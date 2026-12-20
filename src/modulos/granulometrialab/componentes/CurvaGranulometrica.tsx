import { memo, useState, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Maximize2, Download } from "lucide-react";
import { Line, XAxis, YAxis, CartesianGrid, Tooltip, ComposedChart, ReferenceLine, ReferenceArea } from "recharts";
import { toast } from "@/components/ui/sonner";
import { exportChartAsImage } from "@/componentes/compartilhados/exportacao-grafico";

import { PontoGranulometrico } from "../types";

interface CurvaGranulometricaProps {
  dados: PontoGranulometrico[];
  d10?: number | null;
  d30?: number | null;
  d60?: number | null;
}

interface DadoGraficoGranulometrico {
  abertura: number;
  aberturaLog: number;
  passante: number;
  aberturaFormatada: string;
}

interface TooltipPayload {
  dataKey?: string;
  payload: {
    aberturaFormatada: string;
    passante: number;
  };
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayload[];
}

interface GraficoContentProps {
  isDialog?: boolean;
  dadosGrafico: DadoGraficoGranulometrico[];
  minAberturaLog: number;
  maxAberturaLog: number;
  ticksX: number[];
  gridLinesX: number[];
}

const Y_TICKS_DIALOG = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100];
const Y_TICKS_COMPACT = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

const LOG10_0_02 = Math.log10(0.02);
const LOG10_0_06 = Math.log10(0.06);
const LOG10_0_2 = Math.log10(0.2);
const LOG10_0_6 = Math.log10(0.6);
const LOG10_2 = Math.log10(2.0);
const LOG10_60 = Math.log10(60);

// Aguarda um ciclo completo de pintura do React/DOM para capturar o gráfico de exportação
const aguardarRenderizacao = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });

// Função para formatar valores logarítmicos de volta para linear
const formatarEixoX = (value: number) => {
  const abertura = Math.pow(10, value);
  if (abertura >= 100) return abertura.toFixed(0);
  if (abertura >= 10) return abertura.toFixed(0);
  if (abertura >= 1) return abertura.toFixed(0);
  if (abertura >= 0.1) return abertura.toFixed(1);
  if (abertura >= 0.01) return abertura.toFixed(2);
  return abertura.toFixed(3);
};

// Tooltip customizado extraído para evitar desmontagem/remontagem a cada render
const CustomTooltip = memo(function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (active && payload && payload.length) {
    const curveData = payload.find(p => p.dataKey === 'passante');

    if (curveData && curveData.payload) {
      const data = curveData.payload;
      return (
        <div className="bg-background/95 backdrop-blur-sm border rounded-lg shadow-lg p-3">
          <p className="font-semibold text-sm mb-1">
            Diâmetro: {data.aberturaFormatada} mm
          </p>
          <p className="text-sm text-primary">
            % Passante: <span className="font-bold">{data.passante.toFixed(1)}%</span>
          </p>
        </div>
      );
    }
  }
  return null;
});

// Componente do gráfico extraído e memoizado
const GraficoContent = memo(function GraficoContent({
  isDialog = false,
  dadosGrafico,
  minAberturaLog,
  maxAberturaLog,
  ticksX,
  gridLinesX,
}: GraficoContentProps) {
  return (
    <ComposedChart
      width={isDialog ? 950 : 1300}
      height={isDialog ? 520 : 380}
      data={dadosGrafico}
      margin={isDialog
        ? { top: 50, right: 40, left: 60, bottom: 80 }
        : { top: 45, right: 30, left: 60, bottom: 50 }
      }
    >
      <defs>
        <linearGradient id="colorCurva" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1} />
          <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
        </linearGradient>
      </defs>

      {/* Fundo branco */}
      <rect width="100%" height="100%" fill="white" />

      {/* Fundo amarelo cobrindo toda a área do gráfico */}
      <ReferenceArea
        x1={minAberturaLog}
        x2={maxAberturaLog}
        y1={0}
        y2={100}
        fill="#fef3c7"
        fillOpacity={0.3}
      />

      {/* Grid: horizontal linear, vertical logarítmico */}
      <CartesianGrid
        strokeDasharray="0"
        stroke="#d1d5db"
        strokeWidth={0.8}
        horizontal={true}
        vertical={false}
      />

      {/* Linhas verticais do grid logarítmico */}
      {gridLinesX.map((valor, index) => {
        const ehDecadaPrincipal = Math.abs(valor - Math.round(valor)) < 0.001;
        return (
          <ReferenceLine
            key={`grid-vertical-${index}`}
            x={valor}
            stroke={ehDecadaPrincipal ? "#000000" : "#9ca3af"}
            strokeWidth={ehDecadaPrincipal ? 2 : 1}
            opacity={ehDecadaPrincipal ? 0.8 : 1}
          />
        );
      })}

      {/* Eixo X - Escala Logarítmica */}
      <XAxis
        dataKey="aberturaLog"
        type="number"
        domain={[minAberturaLog, maxAberturaLog]}
        ticks={ticksX}
        tickFormatter={formatarEixoX}
        label={{
          value: 'Diâmetro das partículas (mm)',
          position: 'bottom',
          offset: isDialog ? 5 : 10,
          style: { fontSize: isDialog ? 14 : 13, fontWeight: 600, fill: '#374151' }
        }}
        tick={{ fontSize: isDialog ? 13 : 12, fill: '#6b7280' }}
        stroke="#9ca3af"
        strokeWidth={1}
      />

      {/* Eixo Y - Porcentagem Passante */}
      <YAxis
        domain={[0, 100]}
        ticks={isDialog ? Y_TICKS_DIALOG : Y_TICKS_COMPACT}
        label={{
          value: '% Passante',
          angle: -90,
          position: 'insideLeft',
          offset: isDialog ? 10 : 5,
          style: { fontSize: isDialog ? 14 : 13, fontWeight: 600, fill: '#374151' }
        }}
        tick={{ fontSize: isDialog ? 13 : 12, fill: '#6b7280' }}
        stroke="#9ca3af"
        strokeWidth={1}
      />

      <Tooltip content={<CustomTooltip />} />

      {/* Área sob a curva */}
      <defs>
        <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
        </linearGradient>
      </defs>

      {/* Linha da curva granulométrica */}
      <Line
        type="monotone"
        dataKey="passante"
        stroke="#065f46"
        strokeWidth={isDialog ? 3 : 2.5}
        dot={{
          fill: "#065f46",
          stroke: "#fff",
          strokeWidth: 2,
          r: isDialog ? 5 : 4
        }}
        activeDot={{
          r: isDialog ? 7 : 6,
          fill: "#065f46",
          stroke: "#fff",
          strokeWidth: 2
        }}
        name=""
      />

      {/* Linhas de delimitação principais (vermelhas grossas) */}
      {/* Limite Argila/Silte: 0.02 mm */}
      {minAberturaLog <= LOG10_0_02 && LOG10_0_02 <= maxAberturaLog && (
        <ReferenceLine
          x={LOG10_0_02}
          stroke="#dc2626"
          strokeWidth={2.5}
          opacity={0.9}
        />
      )}

      {/* Limite Silte/Areia: 0.06 mm */}
      {minAberturaLog <= LOG10_0_06 && LOG10_0_06 <= maxAberturaLog && (
        <ReferenceLine
          x={LOG10_0_06}
          stroke="#dc2626"
          strokeWidth={2.5}
          opacity={0.9}
        />
      )}

      {/* Limite Areia/Pedregulho: 2.0 mm */}
      {minAberturaLog <= LOG10_2 && LOG10_2 <= maxAberturaLog && (
        <ReferenceLine
          x={LOG10_2}
          stroke="#dc2626"
          strokeWidth={2.5}
          opacity={0.9}
        />
      )}

      {/* Limite máximo Pedregulho: 60 mm */}
      {minAberturaLog <= LOG10_60 && LOG10_60 <= maxAberturaLog && (
        <ReferenceLine
          x={LOG10_60}
          stroke="#dc2626"
          strokeWidth={2.5}
          opacity={0.9}
        />
      )}

      {/* Subdivisões da Areia (linhas vermelhas mais finas) */}
      {/* Areia Fina/Média: 0.2 mm */}
      {minAberturaLog <= LOG10_0_2 && LOG10_0_2 <= maxAberturaLog && (
        <ReferenceLine
          x={LOG10_0_2}
          stroke="#dc2626"
          strokeWidth={1.5}
          opacity={0.7}
        />
      )}

      {/* Areia Média/Grossa: 0.6 mm */}
      {minAberturaLog <= LOG10_0_6 && LOG10_0_6 <= maxAberturaLog && (
        <ReferenceLine
          x={LOG10_0_6}
          stroke="#dc2626"
          strokeWidth={1.5}
          opacity={0.7}
        />
      )}

      {/* Labels das frações principais */}
      <>
        {/* Label ARGILA (< 0.02 mm) */}
        {minAberturaLog <= LOG10_0_02 && (
          <ReferenceLine
            x={(minAberturaLog + LOG10_0_02) / 2}
            stroke="transparent"
            label={{
              value: 'ARGILA',
              position: 'top',
              fill: '#dc2626',
              fontSize: isDialog ? 13 : 11,
              fontWeight: 'bold',
              offset: 20
            }}
          />
        )}

        {/* Label SILTE (0.02 - 0.06 mm) */}
        {minAberturaLog <= LOG10_0_06 && maxAberturaLog >= LOG10_0_02 && (
          <ReferenceLine
            x={(LOG10_0_02 + LOG10_0_06) / 2}
            stroke="transparent"
            label={{
              value: 'SILTE',
              position: 'top',
              fill: '#dc2626',
              fontSize: isDialog ? 13 : 11,
              fontWeight: 'bold',
              offset: 20
            }}
          />
        )}

        {/* Label AREIA (0.06 - 2.0 mm) */}
        {minAberturaLog <= LOG10_2 && maxAberturaLog >= LOG10_0_06 && (
          <ReferenceLine
            x={(LOG10_0_06 + LOG10_2) / 2}
            stroke="transparent"
            label={{
              value: 'AREIA',
              position: 'top',
              fill: '#dc2626',
              fontSize: isDialog ? 13 : 11,
              fontWeight: 'bold',
              offset: 20
            }}
          />
        )}

        {/* Subdivisões da Areia - Labels (acima do gráfico) */}
        {minAberturaLog <= LOG10_0_2 && maxAberturaLog >= LOG10_0_06 && (
          <ReferenceLine
            x={(LOG10_0_06 + LOG10_0_2) / 2}
            stroke="transparent"
            label={{
              value: 'Fina',
              position: 'top',
              fill: '#991b1b',
              fontSize: isDialog ? 11 : 9,
              fontWeight: '600',
              offset: 5
            }}
          />
        )}

        {minAberturaLog <= LOG10_0_6 && maxAberturaLog >= LOG10_0_2 && (
          <ReferenceLine
            x={(LOG10_0_2 + LOG10_0_6) / 2}
            stroke="transparent"
            label={{
              value: 'Média',
              position: 'top',
              fill: '#991b1b',
              fontSize: isDialog ? 11 : 9,
              fontWeight: '600',
              offset: 5
            }}
          />
        )}

        {minAberturaLog <= LOG10_2 && maxAberturaLog >= LOG10_0_6 && (
          <ReferenceLine
            x={(LOG10_0_6 + LOG10_2) / 2}
            stroke="transparent"
            label={{
              value: 'Grossa',
              position: 'top',
              fill: '#991b1b',
              fontSize: isDialog ? 11 : 9,
              fontWeight: '600',
              offset: 5
            }}
          />
        )}

        {/* Label PEDREGULHO (2.0 - 60 mm) */}
        {maxAberturaLog >= LOG10_2 && (
          <ReferenceLine
            x={(LOG10_2 + Math.min(maxAberturaLog, LOG10_60)) / 2}
            stroke="transparent"
            label={{
              value: 'PEDREGULHO',
              position: 'top',
              fill: '#dc2626',
              fontSize: isDialog ? 13 : 11,
              fontWeight: 'bold',
              offset: 20
            }}
          />
        )}
      </>
    </ComposedChart>
  );
});

// Otimizado com React.memo para evitar re-renders desnecessários
const CurvaGranulometrica = memo(function CurvaGranulometrica({ dados, d10, d30, d60 }: CurvaGranulometricaProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [exportando, setExportando] = useState(false);

  // Função para exportar como JPG montando o container de exportação sob demanda
  const handleExportJPG = useCallback(async () => {
    setExportando(true);
    try {
      await aguardarRenderizacao();
      await exportChartAsImage("curva-granulometrica-ampliada", "curva_granulometrica");
    } finally {
      setExportando(false);
    }
  }, []);

  // Preparar dados para o gráfico (ordenar por abertura crescente para plotagem)
  const dadosGrafico = useMemo<DadoGraficoGranulometrico[]>(() => {
    return [...dados]
      .filter(ponto => ponto.abertura > 0)
      .sort((a, b) => a.abertura - b.abertura)
      .map(ponto => ({
        abertura: ponto.abertura,
        aberturaLog: Math.log10(ponto.abertura),
        passante: ponto.porc_passante,
        aberturaFormatada: ponto.abertura >= 1
          ? ponto.abertura.toFixed(1)
          : ponto.abertura.toFixed(3),
      }));
  }, [dados]);

  // Calcular domínio, ticks principais e linhas do grid logarítmico
  const { validoLog, minAberturaLog, maxAberturaLog, ticksX, gridLinesX } = useMemo(() => {
    const valoresLog = dadosGrafico.map(d => d.aberturaLog).filter(v => isFinite(v));
    if (valoresLog.length === 0) {
      return {
        validoLog: false,
        minAberturaLog: -2,
        maxAberturaLog: 1,
        ticksX: [-2, -1, 0, 1],
        gridLinesX: [] as number[],
      };
    }

    const minLog = Math.floor(Math.min(...valoresLog) - 0.2);
    const maxLog = Math.ceil(Math.max(...valoresLog) + 0.2);

    const ticks: number[] = [];
    for (let i = minLog; i <= maxLog; i++) {
      ticks.push(i);
    }

    const gridLines: number[] = [];
    for (let decada = minLog; decada <= maxLog; decada++) {
      for (let subdiv = 1; subdiv <= 9; subdiv++) {
        const valor = decada + Math.log10(subdiv);
        if (valor >= minLog && valor <= maxLog) {
          gridLines.push(valor);
        }
      }
    }
    gridLines.push(maxLog);

    return {
      validoLog: true,
      minAberturaLog: minLog,
      maxAberturaLog: maxLog,
      ticksX: ticks.length > 0 ? ticks : [-2, -1, 0, 1],
      gridLinesX: [...new Set(gridLines)].sort((a, b) => a - b),
    };
  }, [dadosGrafico]);

  // Se não há dados, retornar mensagem
  if (dadosGrafico.length === 0) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground">
          Nenhum dado disponível para plotar a curva granulométrica.
        </p>
      </div>
    );
  }

  if (!validoLog) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground">
          Erro ao calcular escala logarítmica dos dados.
        </p>
      </div>
    );
  }

  return (
    <div id="curva-granulometrica-chart" className="space-y-4">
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
              <DialogTitle>Curva Granulométrica - Visualização Ampliada</DialogTitle>
            </DialogHeader>
            <div className="w-full flex justify-center items-center p-4">
              <GraficoContent
                isDialog={true}
                dadosGrafico={dadosGrafico}
                minAberturaLog={minAberturaLog}
                maxAberturaLog={maxAberturaLog}
                ticksX={ticksX}
                gridLinesX={gridLinesX}
              />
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
          <div id="curva-granulometrica-ampliada" className="bg-white p-6" style={{ width: '1000px' }}>
            <GraficoContent
              isDialog={true}
              dadosGrafico={dadosGrafico}
              minAberturaLog={minAberturaLog}
              maxAberturaLog={maxAberturaLog}
              ticksX={ticksX}
              gridLinesX={gridLinesX}
            />
          </div>
        </div>
      )}

      {/* Gráfico */}
      <div className="w-full h-[420px] border rounded-lg overflow-x-auto overflow-y-hidden flex items-center p-2 shadow-sm" style={{ backgroundColor: 'white' }}>
        <GraficoContent
          isDialog={false}
          dadosGrafico={dadosGrafico}
          minAberturaLog={minAberturaLog}
          maxAberturaLog={maxAberturaLog}
          ticksX={ticksX}
          gridLinesX={gridLinesX}
        />
      </div>

      {/* Legenda dos diâmetros característicos */}
      <div className="grid grid-cols-2 gap-4">
        {/* Diâmetros característicos */}
        {(d10 || d30 || d60) && (
          <div className="p-4 rounded-lg bg-white dark:bg-gray-900 border shadow-sm">
            <p className="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300">Diâmetros Característicos</p>
            <div className="space-y-2 text-sm">
              {d10 && (
                <div className="flex items-center gap-3 p-2 rounded-md hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors">
                  <div className="w-4 h-4 rounded-full bg-red-500 shadow-sm"></div>
                  <span className="text-gray-700 dark:text-gray-300"><strong>D10</strong> = {d10.toFixed(4)} mm</span>
                </div>
              )}
              {d30 && (
                <div className="flex items-center gap-3 p-2 rounded-md hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-colors">
                  <div className="w-4 h-4 rounded-full bg-amber-500 shadow-sm"></div>
                  <span className="text-gray-700 dark:text-gray-300"><strong>D30</strong> = {d30.toFixed(4)} mm</span>
                </div>
              )}
              {d60 && (
                <div className="flex items-center gap-3 p-2 rounded-md hover:bg-green-50 dark:hover:bg-green-950/30 transition-colors">
                  <div className="w-4 h-4 rounded-full bg-green-500 shadow-sm"></div>
                  <span className="text-gray-700 dark:text-gray-300"><strong>D60</strong> = {d60.toFixed(4)} mm</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Classificação granulométrica */}
        <div className="p-4 rounded-lg bg-white dark:bg-gray-900 border shadow-sm">
          <p className="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300">Limites de Tamanho (ABNT)</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2 rounded-md bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
              <span className="font-semibold text-amber-900 dark:text-amber-300">Argila</span>
              <div className="text-amber-800 dark:text-amber-400 font-medium mt-1">&lt; 0.002 mm</div>
            </div>
            <div className="p-2 rounded-md bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800">
              <span className="font-semibold text-orange-900 dark:text-orange-300">Silte</span>
              <div className="text-orange-800 dark:text-orange-400 font-medium mt-1">0.002-0.06</div>
            </div>
            <div className="p-2 rounded-md bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800">
              <span className="font-semibold text-yellow-900 dark:text-yellow-300">Areia</span>
              <div className="text-yellow-800 dark:text-yellow-400 font-medium mt-1">0.06-2.0</div>
            </div>
            <div className="p-2 rounded-md bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700">
              <span className="font-semibold text-gray-900 dark:text-gray-300">Pedregulho</span>
              <div className="text-gray-800 dark:text-gray-400 font-medium mt-1">2.0-60 mm</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default CurvaGranulometrica;

