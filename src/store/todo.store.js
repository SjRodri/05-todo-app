import { Todo } from "../todos/models/todo.model";

export const Filters = {
    All: 'all',
    Completed: 'Completed',
    Pending: 'Pending'
};

export const CategoryFilters = {
    All: 'all',
    Personal: 'personal',
    Trabajo: 'trabajo',
    Urgente: 'urgente',
    Otro: 'otro'
};

const state = {
    todos: [],
    filter: Filters.All,
    categoryFilter: CategoryFilters.All,
};

const initStore = () => {
    loadStore();
    console.log('InitStore <3');
};

const loadStore = () => {
    if (!localStorage.getItem('state')) return;

    const {
        todos = [],
        filter = Filters.All,
        categoryFilter = CategoryFilters.All
    } = JSON.parse(localStorage.getItem('state'));

    state.todos = todos;
    state.filter = filter;
    state.categoryFilter = categoryFilter;
};

const saveStateToLocalStorage = () => {
    localStorage.setItem('state', JSON.stringify(state));
};

const getTodos = (filter = Filters.All) => {
    let list;

    switch (filter) {
        case Filters.All:
            list = [...state.todos];
            break;
        case Filters.Completed:
            list = state.todos.filter(todo => todo.done);
            break;
        case Filters.Pending:
            list = state.todos.filter(todo => !todo.done);
            break;
        default:
            throw new Error(`Option ${filter} is not valid.`);
    }

    if (state.categoryFilter !== CategoryFilters.All) {
        list = list.filter(
            todo => (todo.category || CategoryFilters.Personal) === state.categoryFilter
        );
    }

    return list;
};

const getTodoById = (todoId) => {
    return state.todos.find(todo => todo.id === todoId) || null;
};

const addTodo = (description, category, dueDate) => {
    if (!description) throw new Error('Description is required');
    state.todos.push(new Todo(description, category, dueDate));
    saveStateToLocalStorage();
};

const toggleTodo = (todoId) => {
    state.todos = state.todos.map(todo => {
        if (todo.id === todoId) {
            todo.done = !todo.done;
        }
        return todo;
    });
    saveStateToLocalStorage();
};

/* =========================
   FUNCIÓN QUE FALTABA
   ========================= */
const updateTodo = (todoId, updates = {}) => {
    state.todos = state.todos.map(todo => {
        if (todo.id === todoId) {
            return {
                ...todo,
                ...updates
            };
        }
        return todo;
    });
    saveStateToLocalStorage();
};

const deleteTodo = (todoId) => {
    state.todos = state.todos.filter(todo => todo.id !== todoId);
    saveStateToLocalStorage();
};

const deleteCompleted = () => {
    state.todos = state.todos.filter(todo => !todo.done);
    saveStateToLocalStorage();
};

const setFilter = (newFilter = Filters.All) => {
    state.filter = newFilter;
    saveStateToLocalStorage();
};

const getCurrentFilter = () => {
    return state.filter;
};

const setCategoryFilter = (newCategoryFilter = CategoryFilters.All) => {
    state.categoryFilter = newCategoryFilter;
    saveStateToLocalStorage();
};

const getCurrentCategoryFilter = () => {
    return state.categoryFilter;
};

export default {
    initStore,
    loadStore,
    saveStateToLocalStorage,
    getTodos,
    getTodoById,
    addTodo,
    toggleTodo,
    updateTodo,
    deleteTodo,
    deleteCompleted,
    setFilter,
    getCurrentFilter,
    setCategoryFilter,
    getCurrentCategoryFilter,
};
