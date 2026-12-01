import { digitsOnly } from "./validation";

// Pessoa da lista de não autorizados com este CPF (com ou sem pontuação).
export function findUnauthorized(people, cpf) {
    const digits = digitsOnly(cpf || "");
    if (digits.length !== 11) return null;
    return (people || []).find((person) => digitsOnly(person.CPF || "") === digits) || null;
}

// Busca por nome ou CPF, como na lista da Guarda.
export function filterUnauthorized(people, term) {
    const text = term.trim().toLowerCase();
    if (!text) return people;
    const digits = digitsOnly(text);
    return people.filter(
        (person) =>
            person.nome?.toLowerCase().includes(text) || (digits && digitsOnly(person.CPF || "").includes(digits))
    );
}
