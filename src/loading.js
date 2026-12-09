export async function initApp(source, publish) {
    publish({ status: 'loading' });
    try {
        const books = await source.load();
        publish({
            status: 'success',
            data: books
        });
    }
    catch {
        publish({
            status: 'error',
            message: 'Сбой сети. Не удалось загрузить книги.'
        });
    }
}
