import React, { useState } from "react";

const disciplinas = [
  { id: "port", nome: "Português" },
  { id: "mat", nome: "Matemática" },
  { id: "hist", nome: "História" },
  { id: "geo", nome: "Geografia" },
  { id: "ing", nome: "Inglês" },
];

function criarEstadoInicial() {
  return Object.fromEntries(
    disciplinas.map((disciplina) => [
      disciplina.id,
      {
        notas: ["", "", "", ""],
        media: null,
        exame: false,
        notaExame: "",
        resultado: "",
      },
    ])
  );
}

function calcularResultadoParcial(media) {
  if (media < 4) return "Reprovado";
  if (media < 7) return "Exame";
  return "Aprovado";
}

export default function App() {
  const [materias, setMaterias] = useState(criarEstadoInicial);

  function atualizarNota(id, indice, valor) {
    setMaterias((estadoAtual) => ({
      ...estadoAtual,
      [id]: {
        ...estadoAtual[id],
        notas: estadoAtual[id].notas.map((nota, i) =>
          i === indice ? valor : nota
        ),
      },
    }));
  }

  function calcularMedias() {
    const novasMaterias = { ...materias };
    let possuiErro = false;

    disciplinas.forEach(({ id, nome }) => {
      const materia = materias[id];

      if (materia.notas.some((nota) => nota.trim() === "")) {
        novasMaterias[id] = {
          ...materia,
          media: null,
          exame: false,
          notaExame: "",
          resultado: "",
        };
        return;
      }

      const notas = materia.notas.map(Number);
      if (notas.some((nota) => !Number.isFinite(nota) || nota < 0 || nota > 10)) {
        possuiErro = true;
        return;
      }

      const media = notas.reduce((soma, nota) => soma + nota, 0) / 4;
      const resultado = calcularResultadoParcial(media);

      novasMaterias[id] = {
        ...materia,
        media,
        exame: resultado === "Exame",
        notaExame: resultado === "Exame" ? materia.notaExame : "",
        resultado: resultado === "Exame" ? "" : resultado,
      };
    });

    if (possuiErro) {
      alert("As notas informadas estão inválidas. Nota mínima: 0; nota máxima: 10.");
      return;
    }

    setMaterias(novasMaterias);
  }

  function finalizar() {
    const novasMaterias = { ...materias };
    let possuiErro = false;

    disciplinas.forEach(({ id }) => {
      const materia = materias[id];

      if (materia.exame) {
        if (materia.notaExame.trim() === "") {
          possuiErro = true;
          return;
        }

        const notaExame = Number(materia.notaExame);
        if (!Number.isFinite(notaExame) || notaExame < 0 || notaExame > 10) {
          possuiErro = true;
          return;
        }

        const notaFinal = (materia.media + notaExame) / 2;
        novasMaterias[id] = {
          ...materia,
          resultado: notaFinal >= 5 ? "Aprovado" : "Reprovado",
        };
      }
    });

    if (possuiErro) {
      alert("Informe uma nota de exame válida entre 0 e 10 para as disciplinas em exame.");
      return;
    }

    setMaterias(novasMaterias);
  }

  function limpar() {
    setMaterias(criarEstadoInicial());
  }

  return (
    <main className="container">
      <h1>Média das Notas</h1>

      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr>
              <th>Disciplina</th>
              <th>1° Bimestre</th>
              <th>2° Bimestre</th>
              <th>3° Bimestre</th>
              <th>4° Bimestre</th>
              <th>Média Anual</th>
              <th>Exame</th>
              <th>Nota do Exame</th>
              <th>Resultado Final</th>
            </tr>
          </thead>

          <tbody>
            {disciplinas.map(({ id, nome }) => {
              const materia = materias[id];

              return (
                <tr key={id}>
                  <td>{nome}</td>

                  {materia.notas.map((nota, indice) => (
                    <td key={indice}>
                      <input
                        type="number"
                        min="0"
                        max="10"
                        step="any"
                        value={nota}
                        onChange={(evento) =>
                          atualizarNota(id, indice, evento.target.value)
                        }
                        aria-label={`${nome}, ${indice + 1}º bimestre`}
                      />
                    </td>
                  ))}

                  <td>
                    {materia.media !== null && (
                      <span
                        className={`media ${
                          materia.media < 4 ? "reprovado" : "aprovado"
                        }`}
                      >
                        {materia.media.toFixed(2)}
                      </span>
                    )}
                  </td>

                  <td>{materia.media !== null ? (materia.exame ? "Sim" : "Não") : ""}</td>

                  <td>
                    {materia.exame && (
                      <input
                        type="number"
                        min="0"
                        max="10"
                        step="any"
                        value={materia.notaExame}
                        onChange={(evento) =>
                          setMaterias((estadoAtual) => ({
                            ...estadoAtual,
                            [id]: {
                              ...estadoAtual[id],
                              notaExame: evento.target.value,
                              resultado: "",
                            },
                          }))
                        }
                        aria-label={`Nota do exame de ${nome}`}
                      />
                    )}
                  </td>

                  <td>
                    {materia.resultado && (
                      <span
                        className={`resultado ${
                          materia.resultado === "Aprovado"
                            ? "aprovado"
                            : "reprovado"
                        }`}
                      >
                        {materia.resultado}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}

            <tr>
              <td colSpan="9" className="acoes">
                <button type="button" onClick={calcularMedias}>
                  Calcular Médias
                </button>
                <button type="button" onClick={finalizar}>
                  Finalizar
                </button>
                <button type="button" onClick={limpar}>
                  Limpar
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </main>
  );
}