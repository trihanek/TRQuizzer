import './style.css'
import { Menu } from './components/Menu.js'
import { quizRegistry } from './registry.js'

// Initialize menu
const menu = new Menu(quizRegistry)
menu.render(document.querySelector('#app'))
