
import { useEffect, useState } from 'react';
import { api } from './api';
import './App.css';

function App() {
    const [tasks, setTasks] = useState([]);
    const [title, setTitle] = useState('');
    const [connected, setConnected] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [editingTitle, setEditingTitle] = useState('');
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        async function initialize() {
            try {
                const health = await api.health();
                setConnected(health.status === 'UP');

                const data = await api.getTasks();
                setTasks(data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        }

        initialize();
    }, []);

    async function execute(action) {
        setError('');
        setBusy(true);

        try {
            await action();
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    async function createTask(event) {
        event.preventDefault();

        if (!title.trim()) return;

        await execute(async () => {
            const task = await api.createTask(title.trim());
            setTasks(previous => [...previous, task]);
            setTitle('');
        });
    }

    async function toggleTask(task) {
        await execute(async () => {
            const updated = await api.updateTask(task.id, {
                completed: !task.completed
            });

            setTasks(previous =>
                previous.map(item =>
                    item.id === updated.id ? updated : item
                )
            );
        });
    }

    async function saveTask(id) {
        if (!editingTitle.trim()) return;

        await execute(async () => {
            const updated = await api.updateTask(id, {
                title: editingTitle.trim()
            });

            setTasks(previous =>
                previous.map(item =>
                    item.id === id ? updated : item
                )
            );

            setEditingId(null);
        });
    }

    async function deleteTask(id) {
        if (!window.confirm('¿Eliminar esta tarea?')) return;

        await execute(async () => {
            await api.deleteTask(id);

            setTasks(previous =>
                previous.filter(item => item.id !== id)
            );
        });
    }

    const completed = tasks.filter(task => task.completed).length;
    const pending = tasks.length - completed;

    const filteredTasks = tasks.filter((task) => {
  const matchesSearch = task.title
    .toLowerCase()
    .includes(search.trim().toLowerCase());

  const matchesFilter =
    filter === 'all' ||
    (filter === 'pending' && !task.completed) ||
    (filter === 'completed' && task.completed);

  return matchesSearch && matchesFilter;
});
    return (
        <main className="container">
            <header className="header">
                <div>
                    <h1>SCM Task Manager</h1>
                    <p>Gestión de tareas del proyecto</p>
                </div>

                <span className={`status ${connected ? 'online' : 'offline'}`}>
                    {connected ? 'API conectada' : 'API desconectada'}
                </span>
            </header>

            <section className="stats">
                <article className="stat">
                    <span>Total de tareas</span>
                    <strong>{tasks.length}</strong>
                </article>

                <article className="stat pending">
                    <span>Pendientes</span>
                    <strong>{pending}</strong>
                </article>

                <article className="stat completed">
                    <span>Completadas</span>
                    <strong>{completed}</strong>
                </article>
            </section>

            <section className="panel">
                <h2>Nueva tarea</h2>

                <form className="task-form" onSubmit={createTask}>
                    <input
                        aria-label="Nueva tarea"
                        value={title}
                        onChange={event => setTitle(event.target.value)}
                        placeholder="Escribe una nueva tarea..."
                        maxLength={255}
                        required
                    />

                    <button
                        className="primary"
                        disabled={busy || loading}
                    >
                        + Agregar
                    </button>
                </form>

                {error && (
                    <p className="error" role="alert">
                        {error}
                    </p>
                )}

                <h2>Mis tareas</h2>
                <div className="task-filters">
  <input
    type="search"
    aria-label="Buscar tareas"
    placeholder="Buscar tareas..."
    value={search}
    onChange={(event) => setSearch(event.target.value)}
  />

  <select
    aria-label="Filtrar tareas"
    value={filter}
    onChange={(event) => setFilter(event.target.value)}
  >
    <option value="all">Todas</option>
    <option value="pending">Pendientes</option>
    <option value="completed">Completadas</option>
  </select>
</div>

<p className="results-count">
  Mostrando {filteredTasks.length} de {tasks.length} tareas
</p>

{!loading &&
  tasks.length > 0 &&
  filteredTasks.length === 0 && (
    <p className="empty">
      No se encontraron tareas con los filtros seleccionados.
    </p>
  )}

                {loading && <p>Cargando tareas...</p>}

                {!loading && tasks.length === 0 && (
                    <p className="empty">
                        No hay tareas registradas.
                    </p>
                )}

                <ul className="task-list">
                    {filteredTasks.map((task) => (
                        <li className="task" key={task.id}>
                            <input
                                type="checkbox"
                                aria-label={`Completar ${task.title}`}
                                checked={task.completed}
                                disabled={busy}
                                onChange={() => toggleTask(task)}
                            />

                            {editingId === task.id ? (
                                <>
                                    <input
                                        className="edit-input"
                                        aria-label="Editar tarea"
                                        value={editingTitle}
                                        maxLength={255}
                                        onChange={event =>
                                            setEditingTitle(event.target.value)
                                        }
                                    />

                                    <button
                                        className="primary"
                                        disabled={busy}
                                        onClick={() => saveTask(task.id)}
                                    >
                                        Guardar
                                    </button>

                                    <button
                                        disabled={busy}
                                        onClick={() => setEditingId(null)}
                                    >
                                        Cancelar
                                    </button>
                                </>
                            ) : (
                                <>
                                    <span className={
                                        task.completed ? 'done' : ''
                                    }>
                                        {task.title}
                                    </span>

                                    <button
                                        className="edit"
                                        disabled={busy}
                                        onClick={() => {
                                            setEditingId(task.id);
                                            setEditingTitle(task.title);
                                        }}
                                    >
                                        Editar
                                    </button>

                                    <button
                                        className="danger"
                                        disabled={busy}
                                        onClick={() => deleteTask(task.id)}
                                    >
                                        Eliminar
                                    </button>
                                </>
                            )}
                        </li>
                    ))}
                </ul>
            </section>

            <footer>
                SCM Project · v{import.meta.env.VITE_APP_VERSION || '1.0.0'}
                <br />
                React + Node.js + PostgreSQL
            </footer>
        </main>
    );
}

export default App;
