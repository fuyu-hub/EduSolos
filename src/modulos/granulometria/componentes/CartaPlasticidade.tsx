// src/components/visualizations/PlasticityChart.tsx
import * as React from 'react';
import { useState,useRef,forwardRef,useImperativeHandle,useMemo,useCallback,memo } from 'react';
import { createPortal } from 'react-dom';
import {
ScatterChart,
XAxis,
YAxis,Customized
} from 'recharts';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog,DialogContent,DialogHeader,DialogTitle,DialogTrigger } from "@/components/ui/dialog";
import { Maximize2,Download } from "lucide-react";
import { exportChartAsImage,getChartImage } from "@/componentes/compartilhados/exportacao-grafico";

interface PlasticityChartProps {
  ll: number | null;
  ip: number | null;
}

export interface PlasticityChartRef {
  exportAsJPG: () => Promise<void>;
  getImageForExport: () => Promise<string | null>;
}

// Informações das zonas de classificação
const zoneInfo = {
  CL: {
    name: "Argila de Baixa Plasticidade",
    description: "Solo argiloso com baixa plasticidade. Características: coesão moderada, compressibilidade média.",
    color: "#00D9A3", // Verde turquesa
    properties: ["Coesão moderada", "Compressibilidade média", "Boa para fundações rasas"]
  },
  CH: {
    name: "Argila de Alta Plasticidade",
    description: "Solo argiloso com alta plasticidade. Características: alta coesão, alta compressibilidade.",
    color: "#FFD700", // Amarelo dourado
    properties: ["Alta coesão", "Alta compressibilidade", "Requer cuidados especiais em fundações"]
  },
  ML: {
    name: "Silte de Baixa Plasticidade",
    description: "Solo siltoso com baixa plasticidade. Características: baixa coesão, comportamento intermediário.",
    color: "#FFB6C1", // Rosa claro
    properties: ["Baixa coesão", "Comportamento intermediário", "Sensível à água"]
  },
  MH: {
    name: "Silte de Alta Plasticidade",
    description: "Solo siltoso com alta plasticidade. Características: comportamento expansivo, alta sensibilidade à água.",
    color: "#87CEEB", // Azul claro
    properties: ["Comportamento expansivo", "Alta sensibilidade à água", "Requer drenagem adequada"]
  },
  "CL-ML": {
    name: "Zona de Transição Argila-Silte (Baixa Plasticidade)",
    description: "Zona de transição entre argila de baixa plasticidade e silte de baixa plasticidade. IP entre 4-7 ou próximo à Linha A.",
    color: "#8B7355", // Marrom claro
    properties: ["Características mistas", "Comportamento variável", "Análise detalhada necessária"]
  },
  "ML-CL": {
    name: "Zona de Transição Silte-Argila (Baixa Plasticidade)",
    description: "Zona de transição entre silte e argila de baixa plasticidade. Próximo à Linha A, abaixo dela.",
    color: "#A0826D", // Marrom médio
    properties: ["Predomínio siltoso", "Características argilosas secundárias", "Sensível à água"]
  },
  "CL-CH": {
    name: "Argila na Transição Baixa/Alta Plasticidade",
    description: "Argila próxima ao limite entre baixa e alta plasticidade (LL próximo a 50%).",
    color: "#7FD97F", // Verde-amarelo
    properties: ["LL próximo a 50%", "Características mistas", "Avaliar compressibilidade"]
  },
  "ML-MH": {
    name: "Silte na Transição Baixa/Alta Plasticidade",
    description: "Silte próximo ao limite entre baixa e alta plasticidade (LL próximo a 50%).",
    color: "#AFB6E1", // Rosa-azul
    properties: ["LL próximo a 50%", "Características mistas", "Avaliar expansividade"]
  },
  "CH-MH": {
    name: "Transição Argila-Silte (Alta Plasticidade)",
    description: "Solo de alta plasticidade próximo à Linha A, com características de argila predominantes.",
    color: "#DAA520", // Dourado escuro
    properties: ["Alta plasticidade", "Próximo à Linha A", "Comportamento argiloso dominante"]
  },
  "MH-CH": {
    name: "Transição Silte-Argila (Alta Plasticidade)",
    description: "Solo de alta plasticidade próximo à Linha A, com características de silte predominantes.",
    color: "#6495ED", // Azul médio
    properties: ["Alta plasticidade", "Próximo à Linha A", "Comportamento siltoso dominante"]
  }
};

// Aguarda um ciclo completo de pintura do React/DOM para capturar o gráfico de exportação
const aguardarRenderizacao = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });

const ZONE_COLORS = {
  cl: '#00D9A3', // Verde turquesa (argila de baixa plasticidade)
  ch: '#FFD700', // Amarelo dourado (argila de alta plasticidade)
  ml_ol: '#FFB6C1', // Rosa claro (silte de baixa plasticidade)
  mh_oh: '#87CEEB', // Azul claro (silte de alta plasticidade)
  cl_ml: '#8B7355' // Marrom claro (zona de transição)
};

const ipA = (llVal: number) => Math.max(0, 0.73 * (llVal - 20));
const LL_IP4_ON_A = (4 / 0.73) + 20;
const LL_IP7_ON_A = (7 / 0.73) + 20;

const polyToPath = (poly: { x: number; y: number }[]) => {
  if (!poly || poly.length === 0) return '';
  const d = poly.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ');
  return d + ' Z';
};

const handleZoneMouseEnter = (e: React.MouseEvent<SVGPathElement>) => {
  e.currentTarget.style.fillOpacity = '0.7';
  e.currentTarget.style.stroke = '#000';
  e.currentTarget.style.strokeWidth = '2';
};

const handleZoneMouseLeave = (e: React.MouseEvent<SVGPathElement>) => {
  e.currentTarget.style.fillOpacity = '0.85';
  e.currentTarget.style.stroke = 'none';
};

/**
 * CustomizedPolygonDrawer:
 * recebe acesso aos scales do gráfico via props (xAxisMap, yAxisMap) e desenha SVG polígonos
 * com base no domínio [0..xMax] e [0..yMax], seguindo a Linha A (ip = 0.73*(ll-20)).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- props injetadas pelo Recharts (sem tipo público)
const CustomizedPolygonDrawer = memo(function CustomizedPolygonDrawer(props: any) {
  const { width, height, xAxisMap, yAxisMap, xDomain, yDomain, onZoneClick, isDialog } = props;

  const xMin = xDomain[0];
  const xMax = xDomain[1];
  const yMin = yDomain[0];
  const yMax = yDomain[1];

  // Memoizar polígonos da Linha A e geometria do grid
  const geometry = useMemo(() => {
    if (!width || !height) return null;

    const xScale = (val: number) => ((val - xMin) / (xMax - xMin)) * width;
    const yScale = (val: number) => height - ((val - yMin) / (yMax - yMin)) * height;

    // Pontos para construir a curva (Linha A) discretizada
    const samples = 120;
    const aPoints: [number, number][] = [];
    for (let i = 0; i <= samples; i++) {
      const llVal = xMin + (i / samples) * (xMax - xMin);
      aPoints.push([llVal, ipA(llVal)]);
    }

    // 1. CL (left-up): ACIMA da Linha A, LL < 50, ACIMA de IP=7
    const leftCL: { x: number; y: number }[] = [];
    leftCL.push({ x: xScale(xMin), y: yScale(yMax) });
    leftCL.push({ x: xScale(Math.min(50, xMax)), y: yScale(yMax) });
    const aPointsTo50 = aPoints.filter(p => p[0] <= 50 && p[0] >= LL_IP7_ON_A).reverse();
    aPointsTo50.forEach(([llv, ipv]) => {
      leftCL.push({ x: xScale(llv), y: yScale(Math.min(ipv, yMax)) });
    });
    leftCL.push({ x: xScale(LL_IP7_ON_A), y: yScale(7) });
    leftCL.push({ x: xScale(xMin), y: yScale(7) });
    leftCL.push({ x: xScale(xMin), y: yScale(yMax) });

    // 2. ML/OL (left-bottom): abaixo da Linha A, LL < 50
    const leftML: { x: number; y: number }[] = [];
    leftML.push({ x: xScale(xMin), y: yScale(yMin) });
    leftML.push({ x: xScale(50), y: yScale(yMin) });
    const ipA_50 = ipA(50);
    leftML.push({ x: xScale(50), y: yScale(Math.min(ipA_50, yMax)) });
    const aPointsFrom50To4 = aPoints.filter(p => p[0] >= LL_IP4_ON_A && p[0] <= 50).reverse();
    aPointsFrom50To4.forEach(([llv, ipv]) => {
      leftML.push({ x: xScale(llv), y: yScale(Math.min(ipv, yMax)) });
    });
    leftML.push({ x: xScale(LL_IP4_ON_A), y: yScale(4) });
    leftML.push({ x: xScale(xMin), y: yScale(4) });
    leftML.push({ x: xScale(xMin), y: yScale(yMin) });

    // 3. CL-ML (faixa entre IP=4 e IP=7 sob a Linha A)
    const clmlPoly: { x: number; y: number }[] = [];
    clmlPoly.push({ x: xScale(xMin), y: yScale(7) });
    clmlPoly.push({ x: xScale(Math.min(LL_IP7_ON_A, Math.min(50, xMax))), y: yScale(7) });
    const aBetween = aPoints.filter(p => p[0] >= LL_IP4_ON_A && p[0] <= LL_IP7_ON_A).reverse();
    aBetween.forEach(([llv, ipv]) => clmlPoly.push({ x: xScale(llv), y: yScale(Math.min(ipv, yMax)) }));
    clmlPoly.push({ x: xScale(Math.min(LL_IP4_ON_A, Math.min(50, xMax))), y: yScale(4) });
    clmlPoly.push({ x: xScale(xMin), y: yScale(4) });

    // 4. CH (right-top): LL >= 50 e IP >= Linha A
    const a50toMax = aPoints.filter(p => p[0] >= 50);
    const rightCHpoly: { x: number; y: number }[] = [];
    rightCHpoly.push({ x: xScale(50), y: yScale(yMax) });
    rightCHpoly.push({ x: xScale(xMax), y: yScale(yMax) });
    rightCHpoly.push({ x: xScale(xMax), y: yScale(Math.min(ipA(xMax), yMax)) });
    a50toMax.forEach(([llv, ipv]) => {
      rightCHpoly.push({ x: xScale(llv), y: yScale(Math.min(ipv, yMax)) });
    });
    rightCHpoly.push({ x: xScale(50), y: yScale(Math.min(ipA_50, yMax)) });

    // 5. MH/OH (right-bottom): LL >= 50 e IP < Linha A
    const rightBottomPoly: { x: number; y: number }[] = [];
    rightBottomPoly.push({ x: xScale(50), y: yScale(yMin) });
    rightBottomPoly.push({ x: xScale(xMax), y: yScale(yMin) });
    rightBottomPoly.push({ x: xScale(xMax), y: yScale(Math.min(ipA(xMax), yMax)) });
    a50toMax.forEach(([llv, ipv]) => {
      rightBottomPoly.push({ x: xScale(llv), y: yScale(Math.min(ipv, yMax)) });
    });
    rightBottomPoly.push({ x: xScale(50), y: yScale(Math.min(ipA_50, yMax)) });

    const verticalTicks = Array.from({ length: Math.floor(xMax / 10) + 1 }, (_, i) => i * 10);
    const horizontalTicks = Array.from({ length: Math.floor(yMax / 10) + 1 }, (_, i) => i * 10);
    const xLabelTicks = Array.from({ length: Math.floor(xMax / 20) + 1 }, (_, i) => i * 20);
    const yLabelTicks = Array.from({ length: 7 }, (_, i) => i * 10);

    return {
      xScale,
      yScale,
      leftCLPath: polyToPath(leftCL),
      leftMLPath: polyToPath(leftML),
      clmlPath: polyToPath(clmlPoly),
      rightCHPath: polyToPath(rightCHpoly),
      rightBottomPath: polyToPath(rightBottomPoly),
      verticalTicks,
      horizontalTicks,
      xLabelTicks,
      yLabelTicks,
    };
  }, [width, height, xMin, xMax, yMin, yMax]);

  // se não tiver escala ou geometria, não desenha
  if (!xAxisMap || !yAxisMap || !geometry) return null;

  const {
    xScale,
    yScale,
    leftCLPath,
    leftMLPath,
    clmlPath,
    rightCHPath,
    rightBottomPath,
    verticalTicks,
    horizontalTicks,
    xLabelTicks,
    yLabelTicks,
  } = geometry;

  // Escala global para o gráfico (no modo ampliado, usar escala maior)
  const chartScale = isDialog ? 0.7 : 0.8;
  const translateX = width * (1 - chartScale) / 2 + (isDialog ? 15 : 25);
  const translateY = height * (1 - chartScale) / 2 - (isDialog ? 5 : 10);

  return (
    <g transform={`translate(${translateX}, ${translateY}) scale(${chartScale})`}>
      {/* 1. CL (verde turquesa - acima da Linha A, esquerda) - BASE */}
      <path
        d={leftCLPath}
        fill={ZONE_COLORS.cl}
        fillOpacity={0.85}
        stroke="none"
        style={{ cursor: 'pointer' }}
        onClick={(e) => onZoneClick && onZoneClick('CL', e)}
        onMouseEnter={handleZoneMouseEnter}
        onMouseLeave={handleZoneMouseLeave}
      />

      {/* 2. CL-ML (marrom - faixa pequena entre IP=4 e IP=7) - POR CIMA DO VERDE */}
      <path
        d={clmlPath}
        fill={ZONE_COLORS.cl_ml}
        fillOpacity={0.85}
        stroke="none"
        style={{ cursor: 'pointer' }}
        onClick={(e) => onZoneClick && onZoneClick('CL-ML', e)}
        onMouseEnter={handleZoneMouseEnter}
        onMouseLeave={handleZoneMouseLeave}
      />

      {/* 3. ML/OL (rosa - toda área abaixo da Linha A, LL < 50) - POR CIMA DE TUDO */}
      <path
        d={leftMLPath}
        fill={ZONE_COLORS.ml_ol}
        fillOpacity={0.85}
        stroke="none"
        style={{ cursor: 'pointer' }}
        onClick={(e) => onZoneClick && onZoneClick('ML', e)}
        onMouseEnter={handleZoneMouseEnter}
        onMouseLeave={handleZoneMouseLeave}
      />

      {/* 4. MH/OH (azul claro - abaixo da Linha A, direita) */}
      <path
        d={rightBottomPath}
        fill={ZONE_COLORS.mh_oh}
        fillOpacity={0.85}
        stroke="none"
        style={{ cursor: 'pointer' }}
        onClick={(e) => onZoneClick && onZoneClick('MH', e)}
        onMouseEnter={handleZoneMouseEnter}
        onMouseLeave={handleZoneMouseLeave}
      />

      {/* 5. CH (amarelo - acima da Linha A, direita) */}
      <path
        d={rightCHPath}
        fill={ZONE_COLORS.ch}
        fillOpacity={0.85}
        stroke="none"
        style={{ cursor: 'pointer' }}
        onClick={(e) => onZoneClick && onZoneClick('CH', e)}
        onMouseEnter={handleZoneMouseEnter}
        onMouseLeave={handleZoneMouseLeave}
      />

      {/* Grid - linhas por cima dos polígonos */}
      <g opacity={0.6}>
        {verticalTicks.map(llVal => (
          <line
            key={`v-${llVal}`}
            x1={xScale(llVal)}
            y1={yScale(yMin)}
            x2={xScale(llVal)}
            y2={yScale(yMax)}
            stroke="#000"
            strokeWidth={0.8}
          />
        ))}
        {horizontalTicks.map(ipVal => (
          <line
            key={`h-${ipVal}`}
            x1={xScale(xMin)}
            y1={yScale(ipVal)}
            x2={xScale(xMax)}
            y2={yScale(ipVal)}
            stroke="#000"
            strokeWidth={0.8}
          />
        ))}
      </g>

      {/* Números do grid */}
      <g opacity={1.0}>
        {yLabelTicks.map(ipVal => (
          <text
            key={`grid-y-${ipVal}`}
            x={xScale(xMin) - 8}
            y={yScale(ipVal)}
            fill="#000"
            fontSize={10}
            fontWeight="700"
            textAnchor="end"
            dominantBaseline="central"
          >
            {ipVal}
          </text>
        ))}

        {/* Label do eixo Y - texto vertical */}
        <text
          x={xScale(xMin) - 30}
          y={yScale(yMax / 2 + 5)}
          fill="#000"
          fontSize={16}
          fontWeight="600"
          textAnchor="middle"
          dominantBaseline="central"
          transform={`rotate(-90, ${xScale(xMin) - 30}, ${yScale(yMax / 2)})`}
        >
          Índice de Plasticidade (IP)
        </text>

        {xLabelTicks.map(llVal => (
          <text
            key={`grid-x-${llVal}`}
            x={xScale(llVal)}
            y={yScale(yMin) + 8}
            fill="#000"
            fontSize={10}
            fontWeight="700"
            textAnchor="middle"
            dominantBaseline="hanging"
          >
            {llVal}
          </text>
        ))}

        {/* Label do eixo X - texto horizontal */}
        <text
          x={xScale(xMax / 2)}
          y={yScale(yMin) + 25}
          fill="#000"
          fontSize={16}
          fontWeight="600"
          textAnchor="middle"
          dominantBaseline="hanging"
        >
          Limite de Liquidez (LL)
        </text>
      </g>

      {/* Zone Labels */}
      <text
        x={xScale(25)}
        y={yScale(35)}
        fill="#000"
        fontSize={16}
        fontWeight="700"
        textAnchor="middle"
        dominantBaseline="central"
      >
        CL
      </text>

      <text
        x={xScale(70)}
        y={yScale(40)}
        fill="#000"
        fontSize={16}
        fontWeight="700"
        textAnchor="middle"
        dominantBaseline="central"
      >
        CH
      </text>

      <text
        x={xScale(43)}
        y={yScale(13)}
        fill="#000"
        fontSize={12}
        fontWeight="600"
        textAnchor="middle"
        dominantBaseline="central"
      >
        ML
      </text>
      <text
        x={xScale(43)}
        y={yScale(9.5)}
        fill="#000"
        fontSize={12}
        fontWeight="600"
        textAnchor="middle"
        dominantBaseline="central"
      >
        ou OL
      </text>

      <text
        x={xScale(70)}
        y={yScale(22)}
        fill="#000"
        fontSize={13}
        fontWeight="600"
        textAnchor="middle"
        dominantBaseline="central"
      >
        MH
      </text>
      <text
        x={xScale(70)}
        y={yScale(17)}
        fill="#000"
        fontSize={13}
        fontWeight="600"
        textAnchor="middle"
        dominantBaseline="central"
      >
        ou OH
      </text>

      <text
        x={xScale(10)}
        y={yScale(5.5)}
        fill="#FFF"
        fontSize={9}
        fontWeight="700"
        textAnchor="middle"
        dominantBaseline="central"
      >
        CL-ML
      </text>

      {/* Line Labels */}
      <text
        x={xScale(55)}
        y={yScale(ipA(55) + 3)}
        fill="#222"
        fontSize={10}
        fontWeight="600"
        textAnchor="middle"
        dominantBaseline="central"
        transform={`rotate(-35, ${xScale(55)}, ${yScale(ipA(55) + 3)})`}
      >
        Linha A
      </text>

      <text
        x={xScale(50)}
        y={yScale(yMax - 5)}
        fill="#222"
        fontSize={10}
        fontWeight="600"
        textAnchor="middle"
        dominantBaseline="central"
      >
        Linha B
      </text>

      {/* Linha A - solid thick line going down to IP=4 (bottom of CL-ML) */}
      <line
        x1={xScale(LL_IP4_ON_A)}
        y1={yScale(4)}
        x2={xScale(xMax)}
        y2={yScale(ipA(xMax))}
        stroke="#000"
        strokeWidth={2.5}
      />

      {/* CL-ML border - black outline */}
      <path
        d={clmlPath}
        fill="none"
        stroke="#000"
        strokeWidth={2}
      />

      {/* Linha B - vertical line at LL=50 */}
      <line
        x1={xScale(50)}
        y1={yScale(yMin)}
        x2={xScale(50)}
        y2={yScale(yMax)}
        stroke="#000"
        strokeWidth={2.5}
      />
    </g>
  );
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- props injetadas pelo Recharts (sem tipo público)
const SoilPointOverlay = memo(function SoilPointOverlay(props: any) {
  const { width, height, xAxisMap, yAxisMap, xDomain, yDomain, ll, ip, isDialog } = props;
  if (!xAxisMap || !yAxisMap || !width || !height) return null;

  const [xMin, xMax] = xDomain;
  const [yMin, yMax] = yDomain;
  const px = ((ll - xMin) / (xMax - xMin)) * width;
  const py = height - ((ip - yMin) / (yMax - yMin)) * height;

  const labelOffsetX = 10;
  const labelOffsetY = -18;

  // Mesma escala do gráfico principal (consistente com CustomizedPolygonDrawer)
  const chartScale = isDialog ? 0.7 : 0.8;
  const translateX = width * (1 - chartScale) / 2 + (isDialog ? 15 : 25);
  const translateY = height * (1 - chartScale) / 2 - (isDialog ? 5 : 10);

  return (
    <g transform={`translate(${translateX}, ${translateY}) scale(${chartScale})`}>
      <circle
        cx={px}
        cy={py}
        r={6}
        fill="#dc2626"
        stroke="#ffffff"
        strokeWidth={2}
        shapeRendering="geometricPrecision"
      />
      <g transform={`translate(${px + labelOffsetX}, ${py + labelOffsetY})`}>
        <rect
          x={-28}
          y={-10}
          width={56}
          height={18}
          fill="#dc2626"
          rx={3}
          opacity={0.95}
          stroke="none"
          shapeRendering="crispEdges"
        />
        <text
          x={0}
          y={2}
          textAnchor="middle"
          fill="#ffffff"
          fontSize={10}
          fontWeight="700"
        >
          ({ll.toFixed(1)}, {ip.toFixed(1)})
        </text>
      </g>
    </g>
  );
});

interface ChartContentProps {
  isDialog?: boolean;
  xDomain: [number, number];
  yDomain: [number, number];
  ll: number | null;
  ip: number | null;
  hasValidData: boolean;
  onZoneClick: (zone: string, event: React.MouseEvent<SVGPathElement>) => void;
}

const CHART_MARGIN_DIALOG = { top: 40, right: 30, left: 50, bottom: 70 };
const CHART_MARGIN_COMPACT = { top: 5, right: 5, bottom: 45, left: 50 };

// Subcomponente do gráfico extraído para fora do render e memoizado
const ChartContent = memo(function ChartContent({
  isDialog = false,
  xDomain,
  yDomain,
  ll,
  ip,
  hasValidData,
  onZoneClick,
}: ChartContentProps) {
  const renderPolygons = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- props injetadas pelo Recharts
(chartProps: any) => (
      <CustomizedPolygonDrawer
        {...chartProps}
        xDomain={xDomain}
        yDomain={yDomain}
        isDialog={isDialog}
        onZoneClick={onZoneClick}
      />
    ),
    [xDomain, yDomain, isDialog, onZoneClick]
  );

  const renderSoilPoint = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- props injetadas pelo Recharts
(chartProps: any) => (
      <SoilPointOverlay
        {...chartProps}
        xDomain={xDomain}
        yDomain={yDomain}
        ll={ll!}
        ip={ip!}
        isDialog={isDialog}
      />
    ),
    [xDomain, yDomain, ll, ip, isDialog]
  );

  return (
    <ScatterChart
      width={isDialog ? 900 : 700}
      height={isDialog ? 480 : 340}
      margin={isDialog ? CHART_MARGIN_DIALOG : CHART_MARGIN_COMPACT}
    >
      <XAxis
        type="number"
        dataKey="ll"
        name="LL"
        domain={xDomain}
        hide={true}
      />

      <YAxis
        type="number"
        dataKey="ip"
        name="IP"
        domain={yDomain}
        hide={true}
      />

      <Customized component={renderPolygons} />

      {hasValidData && <Customized component={renderSoilPoint} />}
    </ScatterChart>
  );
});

const PlasticityChart = memo(forwardRef<PlasticityChartRef, PlasticityChartProps>(({ ll, ip }, ref) => {
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [showZoneInfo, setShowZoneInfo] = useState<boolean>(false);
  const [popupPosition, setPopupPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [exportando, setExportando] = useState(false);
  const popupRef = React.useRef<HTMLDivElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const chartAmpliado = useRef<HTMLDivElement>(null);

  // Função para exportar como JPG (monta container sob demanda apenas durante a captura)
  const handleExportJPG = useCallback(async () => {
    setExportando(true);
    try {
      await aguardarRenderizacao();
      await exportChartAsImage("carta-plasticidade-ampliada", "carta_plasticidade");
    } finally {
      setExportando(false);
    }
  }, []);

  // Função para obter imagem para exportação (sem download), montando sob demanda
  const getImageForExport = useCallback(async (): Promise<string | null> => {
    setExportando(true);
    try {
      await aguardarRenderizacao();
      return await getChartImage('carta-plasticidade-ampliada', { scale: 2 });
    } finally {
      setExportando(false);
    }
  }, []);

  // Expor as funções via ref
  useImperativeHandle(ref, () => ({
    exportAsJPG: handleExportJPG,
    getImageForExport: getImageForExport
  }), [handleExportJPG, getImageForExport]);

  // Fecha o popup ao clicar fora
  React.useEffect(() => {
    if (!showZoneInfo) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const isZoneClick = target.tagName === 'path' && target.style.cursor === 'pointer';

      if (popupRef.current && !popupRef.current.contains(target) && !isZoneClick) {
        setShowZoneInfo(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showZoneInfo]);

  const handleZoneClick = useCallback((zone: string, event: React.MouseEvent<SVGPathElement>) => {
    setPopupPosition({
      x: event.clientX,
      y: event.clientY
    });
    setSelectedZone(zone);
    setShowZoneInfo(true);
  }, []);

  // Verificar se os dados são válidos para mostrar ponto e classificação
  const hasValidData = ll !== null && ip !== null && !isNaN(ll) && !isNaN(ip) && ll > 0 && ip >= 0;

  // --- domains memoizados ---
  const xMax = hasValidData ? Math.max(100, Math.ceil((ll! + 10) / 10) * 10) : 100;
  const yMax = hasValidData ? Math.max(60, Math.ceil((ip! + 5) / 5) * 5) : 60;
  const xDomain = useMemo<[number, number]>(() => [0, xMax], [xMax]);
  const yDomain = useMemo<[number, number]>(() => [0, yMax], [yMax]);

  return (
    <div className="space-y-2 relative">
      {/* Botões Ampliar e Exportar */}
      <div className="flex justify-end gap-2">
        <Button
          onClick={handleExportJPG}
          variant="outline"
          size="sm"
          className="gap-2"
        >
          <Download className="w-4 h-4" />
          Salvar JPG
        </Button>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <Maximize2 className="w-4 h-4" />
              Ampliar
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-5xl max-h-[90vh] w-full">
            <DialogHeader>
              <DialogTitle>Carta de Plasticidade de Casagrande - Visualização Ampliada</DialogTitle>
            </DialogHeader>
            <div className="w-full flex justify-center items-center p-2">
              <div ref={chartAmpliado} className="bg-white p-4 rounded-xl border border-border shadow-sm">
                <ChartContent
                  isDialog={true}
                  xDomain={xDomain}
                  yDomain={yDomain}
                  ll={ll}
                  ip={ip}
                  hasValidData={hasValidData}
                  onZoneClick={handleZoneClick}
                />
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Container de exportação montado sob demanda apenas durante a captura */}
      {exportando && (
        <div
          className="fixed pointer-events-none"
          style={{
            left: '-9999px',
            top: 0,
            width: 'max-content',
            zIndex: -9999
          }}
        >
          <div id="carta-plasticidade-ampliada" className="bg-white p-6" style={{ width: '900px' }}>
            <ChartContent
              isDialog={true}
              xDomain={xDomain}
              yDomain={yDomain}
              ll={ll}
              ip={ip}
              hasValidData={hasValidData}
              onZoneClick={handleZoneClick}
            />
          </div>
        </div>
      )}

      {/* Gráfico principal - compacto com fundo branco */}
      <div ref={chartRef} className="bg-white p-4 rounded-xl border border-border shadow-sm w-full overflow-x-auto" data-tour="carta-interativa">
        <div className="flex items-center justify-center">
          <ChartContent
            isDialog={false}
            xDomain={xDomain}
            yDomain={yDomain}
            ll={ll}
            ip={ip}
            hasValidData={hasValidData}
            onZoneClick={handleZoneClick}
          />
        </div>
      </div>

      {/* Popover da zona selecionada - renderizado via Portal no body */}
      {showZoneInfo && selectedZone && createPortal(
        <div
          ref={popupRef}
          className="fixed animate-in fade-in slide-in-from-bottom-2 duration-200"
          style={{
            left: `${popupPosition.x}px`,
            top: `${popupPosition.y - 10}px`,
            transform: 'translate(-50%, -100%)',
            zIndex: 9999,
            pointerEvents: 'auto'
          }}
        >
          <div className="bg-popover text-popover-foreground rounded-md border border-border shadow-2xl max-w-[280px] p-2.5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 pb-1 border-b border-border/30">
                <div
                  className="w-3 h-3 rounded flex-shrink-0"
                  style={{ backgroundColor: zoneInfo[selectedZone as keyof typeof zoneInfo]?.color }}
                />
                <span className="font-semibold text-xs">Zona {selectedZone}</span>
                <Badge variant="outline" className="text-[10px] h-4 px-1" style={{ backgroundColor: zoneInfo[selectedZone as keyof typeof zoneInfo]?.color + '20' }}>
                  {zoneInfo[selectedZone as keyof typeof zoneInfo]?.name}
                </Badge>
              </div>
              <p className="text-[11px] text-muted-foreground leading-snug">
                {zoneInfo[selectedZone as keyof typeof zoneInfo]?.description}
              </p>
              <div className="space-y-1 pt-0.5">
                <div className="font-medium text-[11px] text-foreground">Características:</div>
                <div className="flex flex-col gap-0.5">
                  {zoneInfo[selectedZone as keyof typeof zoneInfo]?.properties.map((prop, index) => (
                    <div key={index} className="flex items-center gap-1 text-[11px]">
                      <div
                        className="w-1 h-1 rounded-full flex-shrink-0"
                        style={{ backgroundColor: zoneInfo[selectedZone as keyof typeof zoneInfo]?.color }}
                      />
                      <span className="text-[11px] leading-tight">{prop}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

    </div>
  );
}));

PlasticityChart.displayName = 'PlasticityChart';

export default PlasticityChart;
