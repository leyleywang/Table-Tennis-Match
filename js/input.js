export class InputHandler {
    constructor() {
        this.keys = {
            w: false,
            s: false,
            ArrowUp: false,
            ArrowDown: false,
        };
        
        this.init();
    }
    
    init() {
        document.addEventListener('keydown', (e) => {
            if (e.key in this.keys) {
                e.preventDefault();
                this.keys[e.key] = true;
            }
        });
        
        document.addEventListener('keyup', (e) => {
            if (e.key in this.keys) {
                this.keys[e.key] = false;
            }
        });
    }
    
    isKeyDown(key) {
        return this.keys[key] || false;
    }
    
    getPlayer1Movement() {
        let movement = 0;
        if (this.isKeyDown('w')) movement -= 1;
        if (this.isKeyDown('s')) movement += 1;
        return movement;
    }
    
    getPlayer2Movement() {
        let movement = 0;
        if (this.isKeyDown('ArrowUp')) movement -= 1;
        if (this.isKeyDown('ArrowDown')) movement += 1;
        return movement;
    }
}
