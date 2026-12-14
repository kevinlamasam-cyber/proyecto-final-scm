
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
    
it('filters tasks by title', async () => {
  api.getTasks.mockResolvedValue([
    { id: 1, title: 'Validar pipeline', completed: false },
    { id: 2, title: 'Publicar release', completed: true }
  ]);

  const user = userEvent.setup();
  render(<App />);

  await screen.findByText('Validar pipeline');

  await user.type(
    screen.getByRole('searchbox', { name: 'Buscar tareas' }),
    'PIPELINE'
  );

  expect(screen.getByText('Validar pipeline')).toBeInTheDocument();
  expect(screen.queryByText('Publicar release')).not.toBeInTheDocument();
});

it('filters pending tasks', async () => {
  api.getTasks.mockResolvedValue([
    { id: 1, title: 'Tarea pendiente', completed: false },
    { id: 2, title: 'Tarea completada', completed: true }
  ]);

  const user = userEvent.setup();
  render(<App />);

  await screen.findByText('Tarea pendiente');

  await user.selectOptions(
    screen.getByRole('combobox', { name: 'Filtrar tareas' }),
    'pending'
  );

  expect(screen.getByText('Tarea pendiente')).toBeInTheDocument();
  expect(screen.queryByText('Tarea completada')).not.toBeInTheDocument();
});

it('filters completed tasks', async () => {
  api.getTasks.mockResolvedValue([
    { id: 1, title: 'Tarea pendiente', completed: false },
    { id: 2, title: 'Tarea completada', completed: true }
  ]);

  const user = userEvent.setup();
  render(<App />);

  await screen.findByText('Tarea completada');

  await user.selectOptions(
    screen.getByRole('combobox', { name: 'Filtrar tareas' }),
    'completed'
  );

  expect(screen.getByText('Tarea completada')).toBeInTheDocument();
  expect(screen.queryByText('Tarea pendiente')).not.toBeInTheDocument();
});

it('shows a message when no tasks match', async () => {
  const user = userEvent.setup();
  render(<App />);

  await screen.findByText('Tarea inicial');

  await user.type(
    screen.getByRole('searchbox', { name: 'Buscar tareas' }),
    'xyz987654'
  );

  expect(
    screen.getByText(
      'No se encontraron tareas con los filtros seleccionados.'
    )
  ).toBeInTheDocument();
});

it('updates the results counter', async () => {
  api.getTasks.mockResolvedValue([
    { id: 1, title: 'Validar pipeline', completed: false },
    { id: 2, title: 'Publicar release', completed: true }
  ]);

  const user = userEvent.setup();
  render(<App />);

  await screen.findByText('Mostrando 2 de 2 tareas');

  await user.type(
    screen.getByRole('searchbox', { name: 'Buscar tareas' }),
    'pipeline'
  );

  expect(
    screen.getByText('Mostrando 1 de 2 tareas')
  ).toBeInTheDocument();
});

it('combines task search and status filters', async () => {
    api.getTasks.mockResolvedValue([
        {
            id: 1,
            title: 'Documentacion SCM',
            completed: false
        },
        {
            id: 2,
            title: 'Documentacion API',
            completed: true
        },
        {
            id: 3,
            title: 'Pruebas backend',
            completed: false
        }
    ]);

    const user = userEvent.setup();

    render(<App />);

    await screen.findByText('Documentacion SCM');

    await user.type(
        screen.getByRole('searchbox', {
            name: 'Buscar tareas'
        }),
        'documentacion'
    );

    await user.selectOptions(
        screen.getByRole('combobox', {
            name: 'Filtrar tareas'
        }),
        'pending'
    );

    expect(
        screen.getByText('Documentacion SCM')
    ).toBeInTheDocument();

    expect(
        screen.queryByText('Documentacion API')
    ).not.toBeInTheDocument();

    expect(
        screen.queryByText('Pruebas backend')
    ).not.toBeInTheDocument();

    expect(
        screen.getByText('Mostrando 1 de 3 tareas')
    ).toBeInTheDocument();
});

    
});
