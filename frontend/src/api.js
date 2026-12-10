
const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
    throw new Error('VITE_API_URL is required');
}

async function request(path, options = {}) {
    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options.headers
        }
    });

    if (!response.ok) {
        const data = await response.json().catch(() => ({}));

        throw new Error(
            data.error || `HTTP error ${response.status}`
        );
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

export const api = {
    health: () => request('/health'),

    getTasks: () => request('/api/tasks'),

    createTask: (title) =>
        request('/api/tasks', {
            method: 'POST',
            body: JSON.stringify({ title })
        }),

    updateTask: (id, data) =>
        request(`/api/tasks/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        }),

    deleteTask: (id) =>
        request(`/api/tasks/${id}`, {
            method: 'DELETE'
        })
};
