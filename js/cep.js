import { onlyDigits } from "./format.js";

// Consulta o ViaCEP e devolve rua, bairro, cidade e UF.
// Esse é o único serviço externo chamado pelo navegador. Ele não participa do pagamento.
export async function lookupCep(cep) {
  const digits = onlyDigits(cep);
  if (digits.length !== 8) {
    const error = new Error("CEP incompleto");
    error.code = "invalid_cep";
    throw error;
  }

  const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
  if (!response.ok) {
    const error = new Error("Não foi possível consultar o CEP agora.");
    error.code = "cep_unavailable";
    throw error;
  }

  const data = await response.json();
  // O ViaCEP responde { erro: true } quando o CEP não existe.
  if (data.erro) {
    const error = new Error("CEP não encontrado.");
    error.code = "cep_not_found";
    throw error;
  }

  return {
    street: data.logradouro ?? "",
    district: data.bairro ?? "",
    city: data.localidade ?? "",
    state: data.uf ?? "",
  };
}
