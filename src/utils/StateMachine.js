// =============================================================================
// StateMachine — Máquina de estados finita genérica
// Uso: new StateMachine(owner, 'estado_inicial', { estado: { onEnter, onUpdate, onExit } })
// =============================================================================

class StateMachine {
    /**
     * @param {object} owner    — El objeto que "posee" la máquina (this del entity)
     * @param {string} initial  — Estado inicial
     * @param {object} states   — Mapa de estados: { nombre: { onEnter, onUpdate, onExit } }
     */
    constructor(owner, initial, states) {
        this.owner = owner;
        this.states = states || {};
        this.current = null;
        this.previous = null;

        if (initial) {
            this.transition(initial);
        }
    }

    /** Registra un estado en tiempo de ejecución */
    addState(name, handlers) {
        this.states[name] = handlers || {};
        return this;
    }

    /** Transiciona al estado indicado (no hace nada si ya está en ese estado) */
    transition(name) {
        if (this.current === name) return;
        if (!this.states[name]) {
            console.warn(`StateMachine: estado desconocido "${name}"`);
            return;
        }

        // Salir del estado actual
        if (this.current && this.states[this.current] && this.states[this.current].onExit) {
            this.states[this.current].onExit.call(this.owner, name);
        }

        this.previous = this.current;
        this.current = name;

        // Entrar en el nuevo estado
        if (this.states[name].onEnter) {
            this.states[name].onEnter.call(this.owner, this.previous);
        }
    }

    /** Llamar en cada frame (desde update()) */
    update(time, delta) {
        if (this.current && this.states[this.current] && this.states[this.current].onUpdate) {
            this.states[this.current].onUpdate.call(this.owner, time, delta);
        }
    }

    /** Comprueba si está en un estado concreto */
    is(name) { return this.current === name; }

    /** Comprueba si está en alguno de los estados dados */
    isAny(...names) { return names.includes(this.current); }
}