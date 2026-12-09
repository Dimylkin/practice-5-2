export function createTemporaryMessage(clearAfterMs, publish) {
    let timer;
    function cancelTimer() {
        if (timer !== undefined) {
            clearTimeout(timer);
            timer = undefined;
        }
    }
    return {
        show(error) {
            cancelTimer();
            publish(error instanceof Error ? error.message : 'Неизвестная ошибка');
            timer = setTimeout(() => {
                timer = undefined;
                publish('');
            }, clearAfterMs);
        },
        clear() {
            cancelTimer();
            publish('');
        },
    };
}
