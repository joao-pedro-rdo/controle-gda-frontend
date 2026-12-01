import { filterUnauthorized, findUnauthorized } from "./unauthorized";

const people = [
    { id: 1, nome: "Pessoa Um", CPF: "52998224725" },
    { id: 2, nome: "Pessoa Dois", CPF: "111.444.777-35" },
    { id: 3, nome: "Sem CPF", CPF: null },
];

test("acha pelo CPF com ou sem pontuação, dos dois lados", () => {
    expect(findUnauthorized(people, "529.982.247-25").id).toBe(1);
    expect(findUnauthorized(people, "11144477735").id).toBe(2);
});

test("CPF incompleto, vazio, com máscara aberta ou fora da lista não acha ninguém", () => {
    ["529.982.247-2_", "", undefined, "___.___.___-__", "123.456.789-09"].forEach((cpf) =>
        expect(findUnauthorized(people, cpf)).toBeNull()
    );
    expect(findUnauthorized(undefined, "52998224725")).toBeNull();
});

test("busca por nome ou CPF; vazio devolve todos", () => {
    const ids = (term) => filterUnauthorized(people, term).map((p) => p.id);
    expect(ids("")).toEqual([1, 2, 3]);
    expect(ids("dois")).toEqual([2]);
    expect(ids("529.982")).toEqual([1]);
    expect(ids("ninguém")).toEqual([]);
});
