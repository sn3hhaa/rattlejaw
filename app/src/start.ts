// Runs first and stays tiny: the title picture and a working menu show at once while the city loads behind them.
import './ui.css'
import {screens} from './screens'

const status=document.querySelector<HTMLElement>('#status')!
let play:((fresh:boolean)=>void)|undefined,waiting=false
// Play pressed early clears the menu, then the run begins as soon as the city is ready.
const show=screens(status,'RATTLEJAW',fresh=>{if(play)play(fresh);else{waiting=true;status.textContent=''}})
show('start')
import('./main').then(game=>game.boot(status,show)).then(start=>{play=start;if(waiting)start(true)})
  .catch(err=>{console.error(err);status.textContent=`${err} • CLICK TO RETRY`;status.onclick=()=>location.reload()})
