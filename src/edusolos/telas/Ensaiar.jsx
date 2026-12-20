import { Laboratorio3D } from '../componentes/Laboratorio3D.jsx';
import '../estilo/ensaiar.css';

// Tela Ensaiar: faixa de abertura e o laboratório 3D ocupando o resto da altura dentro da casca compartilhada.
// Cabe numa tela de notebook (1366×768, 1536×690 e 1920×875) sem rolar.

const PASSOS = [
  ['Entre numa sala', 'Comece pelo preparo da amostra'],
  ['Escolha o ensaio', 'O solo certo já está na bancada'],
  ['Leve o resultado', 'Os números seguem para o Calcular'],
];

export function Ensaiar() {
  return (
    <div className="edusolos-ensaiar ep-tela">
      <main className="ep-corpo">
        <section className="ep-faixa" aria-labelledby="ep-titulo">
          <div className="ep-tx">
            <h1 id="ep-titulo">Faça os ensaios no laboratório</h1>
            <p className="ep-sub">Cinco salas e 16 ensaios, na ordem em que o solo chega: do preparo da amostra até o campo.</p>
          </div>
          <ol className="ep-passos" aria-label="Como usar">
            {PASSOS.map(([t, d]) => (
              <li key={t}>
                <span>
                  <b>{t}</b>
                  <span>{d}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>
        <section className="ep-lab" aria-label="Laboratório de ensaios em 3D">
          <Laboratorio3D />
        </section>
      </main>
    </div>
  );
}
