if (typeof window !== 'undefined') {
    const mock = () => {
        let storage: {[key: string]: string} = {};
        return {
            getItem: (key: string) => (key in storage ? storage[key] : null),
            setItem: (key: string, value: string) => (storage[key] = value || ''),
            removeItem: (key: string) => delete storage[key],
            clear: () => (storage = {}),
        };
    };

    Object.defineProperty(window, 'localStorage', {value: mock(), configurable: true});
    Object.defineProperty(window, 'sessionStorage', {value: mock(), configurable: true});
    Object.defineProperty(window, 'scrollIntoView', {value: mock(), configurable: true});
    Object.defineProperty(window, 'getComputedStyle', {
        value: () => ['-webkit-appearance'],
        configurable: true,
    });
    (window as unknown as {HTMLElement: typeof HTMLElement}).HTMLElement.prototype.scrollIntoView = function () {};
}
