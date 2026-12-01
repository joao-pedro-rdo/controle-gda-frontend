// Datas no fuso do navegador. `toISOString()` usa UTC, então à noite no
// Brasil (UTC-3) ele já aponta para o dia seguinte; use estes helpers para
// "hoje", campos <input type="date"> e intervalos de um dia.

const pad = (value) => String(value).padStart(2, "0");

// YYYY-MM-DD do dia local (valor de <input type="date">).
export function localDateInput(date = new Date()) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Date do dia local a partir de YYYY-MM-DD. `new Date("2026-11-30")` é lido em
// UTC e, no Brasil, cai no dia anterior.
export function parseLocalDate(value) {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
}

// HH:mm local (valor de <input type="time">).
export function localTimeInput(date = new Date()) {
    return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// Últimas 24 horas nos campos do relatório de entradas e saídas. O fim passa
// para o minuto seguinte: os campos não têm segundos, e o registro feito neste
// minuto ficaria de fora.
export function last24Hours(now = new Date()) {
    const start = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const end = new Date(now.getTime() + 60 * 1000);
    return {
        startDate: localDateInput(start),
        startTime: localTimeInput(start),
        endDate: localDateInput(end),
        endTime: localTimeInput(end),
    };
}

// Início do dia local (00:00) e início do dia seguinte, como instantes ISO.
export function localDayRange(date = new Date()) {
    const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    return { from: start.toISOString(), to: end.toISOString() };
}
