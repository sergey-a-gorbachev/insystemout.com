/**
 * Первый фильтр переводит каталог на другой маршрут, и компонент создаётся заново.
 * Здесь лежит то, что должно это пережить: открыта ли панель и на какой кнопке был фокус.
 */
export const memory = { panel: '', focus: '' }

export const focusKey = (facet: string, value: string) => `${facet}:${value}`
