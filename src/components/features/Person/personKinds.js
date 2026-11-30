// Militar e permissionário têm o mesmo fluxo de cadastro; aqui fica o que muda.
export const PERSON_KINDS = {
    militar: {
        api: "/militares",
        formPath: "/militares",
        listPath: "/lista-militares",
        csv: "militares",
        one: "Militar",
        many: "Militares",
        label: (p) => [p.pg, p.warName].filter(Boolean).join(" "),
        rules: {
            completeName: ["Nome completo", "name", true],
            warName: ["Nome de guerra", "text", true],
            pg: ["P/G", "text", true],
            CPF: ["CPF", "cpf", true],
            driverLicense: ["CNH", "cnh", false],
            company: ["Esquadrão", "text", false],
            section: ["Seção de lotação", "text", false],
        },
    },
    permissionario: {
        api: "/permissionarios",
        formPath: "/permissionarios",
        listPath: "/lista-permissionarios",
        csv: "permissionarios",
        one: "Permissionário",
        many: "Permissionários",
        label: (p) => p.completeName,
        rules: {
            completeName: ["Nome completo", "name", true],
            CPF: ["CPF", "cpf", true],
            driverLicense: ["CNH", "cnh", false],
            local: ["Local", "text", false],
        },
    },
};
