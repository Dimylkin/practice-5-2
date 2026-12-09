import { afterEach, describe, expect, it, vi } from 'vitest';
import { initApp } from '../src/loading';
import { createTemporaryMessage } from '../src/temporary-message';
const book = { id: 'b-1', title: 'Дюна', authors: ['Фрэнк Герберт'] };
describe('Асинхронная загрузка', () => {
    // Образец: проверка результата и взаимодействия с зависимостью.
    it('при успешной загрузке обращается к источнику один раз', async () => {
        const states = [];
        const source = { load: vi.fn(async () => [book]) };
        await initApp(source, state => states.push(state));
        expect(source.load).toHaveBeenCalledTimes(1);
        expect(states).toEqual([
            { status: 'loading' },
            { status: 'success', data: [book] },
        ]);
    });
    it('повторяет загрузку только после явного запуска', async () => {
        const states = [];
        const source = {
            load: vi.fn()
                .mockRejectedValueOnce(new Error('Источник недоступен'))
                .mockResolvedValueOnce([book]),
        };
        await expect(initApp(source, state => states.push(state))).resolves.toBeUndefined();
        expect(source.load).toHaveBeenCalledTimes(1);
        expect(states).toEqual([
            { status: 'loading' },
            { status: 'error', message: 'Сбой сети. Не удалось загрузить книги.' },
        ]);
        await expect(initApp(source, state => states.push(state))).resolves.toBeUndefined();
        expect(source.load).toHaveBeenCalledTimes(2);
        expect(states).toEqual([
            { status: 'loading' },
            { status: 'error', message: 'Сбой сети. Не удалось загрузить книги.' },
            { status: 'loading' },
            { status: 'success', data: [book] },
        ]);
    });
});
describe('Временное сообщение', () => {
    afterEach(() => {
        vi.useRealTimers();
    });
    // Образец: синхронный обработчик таймера, виртуальное время.
    it('показывает сообщение сразу и очищает его через заданный интервал', () => {
        vi.useFakeTimers();
        const texts = [];
        const message = createTemporaryMessage(1000, text => texts.push(text));
        message.show(new Error('Ошибка A'));
        expect(texts).toEqual(['Ошибка A']);
        vi.advanceTimersByTime(1000);
        expect(texts).toEqual(['Ошибка A', '']);
    });
    it('сохраняет сообщение до конца заданного интервала', () => {
        vi.useFakeTimers();
        const texts = [];
        const message = createTemporaryMessage(1000, text => texts.push(text));
        message.show(new Error('Ошибка A'));
        vi.advanceTimersByTime(999);
        expect(texts).toEqual(['Ошибка A']);
        vi.advanceTimersByTime(1);
        expect(texts).toEqual(['Ошибка A', '']);
    });
    it('даёт новому сообщению полный интервал показа', () => {
        vi.useFakeTimers();
        const texts = [];
        const message = createTemporaryMessage(1000, text => texts.push(text));
        message.show(new Error('Ошибка A'));
        vi.advanceTimersByTime(700);
        message.show(new Error('Ошибка B'));
        vi.advanceTimersByTime(300);
        expect(texts).toEqual(['Ошибка A', 'Ошибка B']);
        vi.advanceTimersByTime(699);
        expect(texts).toEqual(['Ошибка A', 'Ошибка B']);
        vi.advanceTimersByTime(1);
        expect(texts).toEqual(['Ошибка A', 'Ошибка B', '']);
    });
    it('показывает заданный текст для неизвестной ошибки', () => {
        const texts = [];
        const message = createTemporaryMessage(1000, text => texts.push(text));
        message.show('не Error');
        expect(texts).toEqual(['Неизвестная ошибка']);
    });
    it('очищает сообщение вручную и отменяет таймер', () => {
        vi.useFakeTimers();
        const texts = [];
        const message = createTemporaryMessage(1000, text => texts.push(text));
        message.show(new Error('Ошибка A'));
        message.clear();
        expect(texts).toEqual(['Ошибка A', '']);
        vi.advanceTimersByTime(1000);
        expect(texts).toEqual(['Ошибка A', '']);
    });
});
