import { expect, test } from 'vitest'
import { kind } from './product'
import { filterTopics } from './search'
import { sign, verify } from './signature'
import { validate } from './useForm'

test('поиск не различает регистр и «ё»', () => {
  const topics = [{ items: ['Приёмка вещи', 'Доставка'] }, { items: ['Оплата'] }]
  expect(filterTopics(topics, ' ПРИЕМ ')).toEqual([{ items: ['Приёмка вещи'] }])
  expect(filterTopics(topics, '')).toBe(topics)
})
test('проверка полей', () => {
  const messages = { required: 'пусто', email: 'почта' }
  const rules = [{ name: 'name' }, { name: 'email', email: true }, { name: 'state', required: false }, { name: 'password', min: { length: 8, message: 'коротко' } }]
  expect(validate({ name: ' ', email: 'a@b', password: '123' }, rules, messages)).toEqual({ name: 'пусто', email: 'почта', password: 'коротко' })
  expect(validate({ name: 'А', email: 'a@b.ru', password: '12345678' }, rules, messages)).toEqual({})
  expect(validate({}, [{ name: 'message', empty: 'опишите' }], messages)).toEqual({ message: 'опишите' })
})
test('подпись Битрикса', () => {
  const body = '{"tags":["product:1"]}'
  expect(verify(body, sign(body, 'key'), 'key')).toBe(true)
  expect(verify(body, sign(body, 'other'), 'key')).toBe(false)
  expect(verify(body, null, 'key')).toBe(false)
  expect(verify(body, sign(body, ''), undefined)).toBe(false)
})
test('цвет внутри фразы', () => {
  expect(kind({ type: 'Пальто', version: 'Хаяши серый' })).toBe('Пальто, хаяши серый')
  expect(kind({ type: 'Джерси', version: 'DP EDF' })).toBe('Джерси, DP EDF')
})
