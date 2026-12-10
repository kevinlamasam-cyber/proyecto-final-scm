
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { api } from './api';

vi.mock('./api', () => ({
    api: {
        health: vi.fn(),
        getTasks: vi.fn(),
        createTask: vi.fn(),
        updateTask: vi.fn(),
        deleteTask: vi.fn()
    }
}));

describe('SCM Task Manager', () => {
    beforeEach(() => {
        vi.resetAllMocks();

        api.health.mockResolvedValue({
            status: 'UP',
            database: 'UP'
        });

        api.getTasks.mockResolvedValue([
            {
                id: 1,
                title: 'Tarea inicial',
                completed: false
            }
        ]);
    });

    it('renders the application title', async () => {
        render(<App />);

        expect(
            screen.getByRole('heading', {
                name: 'SCM Task Manager'
            })
        ).toBeInTheDocument();

        await screen.findByText('Tarea inicial');
    });

    it('shows the API connection status', async () => {
        render(<App />);

        expect(
            await screen.findByText('API conectada')
        ).toBeInTheDocument();

        await screen.findByText('Tarea inicial');
    });

    it('loads existing tasks', async () => {
        render(<App />);

        expect(
            await screen.findByText('Tarea inicial')
        ).toBeInTheDocument();

        expect(api.getTasks).toHaveBeenCalled();
    });

    it('creates a new task', async () => {
        const user = userEvent.setup();

        api.createTask.mockResolvedValue({
            id: 2,
            title: 'Nueva tarea SCM',
            completed: false
        });

        render(<App />);

        await screen.findByText('Tarea inicial');

        await user.type(
            screen.getByRole('textbox', {
                name: 'Nueva tarea'
            }),
            'Nueva tarea SCM'
        );

        await user.click(
            screen.getByRole('button', {
                name: /agregar/i
            })
        );

        expect(
            await screen.findByText('Nueva tarea SCM')
        ).toBeInTheDocument();

        expect(api.createTask).toHaveBeenCalledWith(
            'Nueva tarea SCM'
        );
    });

    it('edits an existing task', async () => {
        const user = userEvent.setup();

        api.updateTask.mockResolvedValue({
            id: 1,
            title: 'Tarea editada',
            completed: false
        });

        render(<App />);

        await screen.findByText('Tarea inicial');

        await user.click(
            screen.getByRole('button', {
                name: 'Editar'
            })
        );

        const input = screen.getByRole('textbox', {
            name: 'Editar tarea'
        });

        await user.clear(input);
        await user.type(input, 'Tarea editada');

        await user.click(
            screen.getByRole('button', {
                name: 'Guardar'
            })
        );

        expect(
            await screen.findByText('Tarea editada')
        ).toBeInTheDocument();

        expect(api.updateTask).toHaveBeenCalledWith(
            1,
            { title: 'Tarea editada' }
        );
    });

    it('marks a task as completed', async () => {
        const user = userEvent.setup();

        api.updateTask.mockResolvedValue({
            id: 1,
            title: 'Tarea inicial',
            completed: true
        });

        render(<App />);

        const checkbox = await screen.findByRole(
            'checkbox',
            { name: 'Completar Tarea inicial' }
        );

        await user.click(checkbox);

        await waitFor(() => {
            expect(checkbox).toBeChecked();
        });

        expect(api.updateTask).toHaveBeenCalledWith(
            1,
            { completed: true }
        );
    });

    it('deletes an existing task', async () => {
        const user = userEvent.setup();

        const confirmation = vi
            .spyOn(window, 'confirm')
            .mockReturnValue(true);

        api.deleteTask.mockResolvedValue(null);

        try {
            render(<App />);

            await screen.findByText('Tarea inicial');

            await user.click(
                screen.getByRole('button', {
                    name: 'Eliminar'
                })
            );

            await waitFor(() => {
                expect(
                    screen.queryByText('Tarea inicial')
                ).not.toBeInTheDocument();
            });

            expect(api.deleteTask).toHaveBeenCalledWith(1);
        } finally {
            confirmation.mockRestore();
        }
    });

    it('shows an error when the API is unavailable', async () => {
        api.health.mockRejectedValue(
            new Error('API unavailable')
        );

        render(<App />);

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent('API unavailable');

        expect(
            screen.getByText('API desconectada')
        ).toBeInTheDocument();
    });
});
