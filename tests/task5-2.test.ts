// Практика 5.2: тесты асинхронного поведения.
// Два теста написаны как образцы: шпион за источником и синхронный throw парсера.
// Остальное — заглушки it.todo: заменяйте на it с телом по ходу заданий 1–3.
// Условие сдачи: в файле не осталось it.todo, все шесть тестов зелёные.
import { describe, expect, it, vi } from "vitest";
import { parseBookList } from "../src/api";
import { initApp } from "../src/loading";
import type { AsyncState, BookSource } from "../src/loading";
import type { Book } from "../src/task1-types";

// Понадобится в задании 3 — раскомментируйте, когда дойдёте:
// import { createTemporaryMessage } from "../src/temporary-message";

const book = { id: "b-1", title: "Дюна", authors: ["Фрэнк Герберт"] };
const dto = {
  id: "b-101", title: "Солярис", author: "Станислав Лем",
  year: 1961, rating: 5,
};
const damaged = [dto, { ...dto, id: "b-102", author: null }];

describe("initApp и шпион за источником", () => {
  it("один прогон: один вызов load и состояния loading затем success", async () => {
    const states: AsyncState<Book[]>[] = [];
    const source: BookSource = { load: vi.fn(async () => [book]) };
    await initApp(source, (s) => states.push(s));
    expect(source.load).toHaveBeenCalledTimes(1);
    expect(states).toEqual([
      { status: "loading" },
      { status: "success", data: [book] },
    ]);
  });

  it.todo("отказ источника: один вызов load и состояния loading затем error");
  // Источник через vi.fn бросает Error внутри async.
  // Утверждения: load вызван один раз; состояния loading, затем error
  // с сообщением "Источник недоступен".
});

describe("Синхронный throw и отказ Promise", () => {
  it("parseBookList бросает синхронно на повреждённых данных", () => {
    expect(() => parseBookList(damaged)).toThrow("books[1].author");
  });

  it.todo("отказ источника становится состоянием error, а initApp завершается без отказа");
  // Два утверждения:
  //   await expect(source.load()).rejects.toThrow("Источник недоступен");
  //   await expect(initApp(source, publish)).resolves.toBeUndefined();
  // Плюс состояния: loading, затем error с тем же сообщением.
});

describe("Временное сообщение и фейковые таймеры", () => {
  it.todo("временное сообщение очищается через три секунды после показа");
  // vi.useFakeTimers() в начале теста, vi.useRealTimers() в конце.
  // Время перематывать только через await vi.advanceTimersByTimeAsync(3000).

  it.todo("новое сообщение откладывает очистку ещё на три секунды");
  // show(A); перемотка 2000; show(B); перемотка 2000 — очистки ещё нет;
  // ещё 1000 — очистка. Сравните весь массив опубликованных текстов.
});
