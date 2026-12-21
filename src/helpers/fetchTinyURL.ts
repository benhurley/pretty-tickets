// Shortens a link through our createTinyURL Netlify function. Returns null on failure.
export const fetchTinyURL = async (url: string): Promise<string | null> => {
    try {
        const response = await fetch(`${window.location.origin}/.netlify/functions/createTinyURL`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url }),
        });

        const data = await response.json().catch(() => ({}));
        if (response.ok && typeof data.tinyUrl === 'string') {
            return data.tinyUrl;
        }
        console.error('Error shortening URL:', response.status, data.error);
    } catch (error) {
        console.error('Error shortening URL:', error);
    }

    return null;
};
