// Runs first and stays tiny: the title picture and a working menu show at once while the city loads behind them.
import './ui.css'
import {screens} from './screens'

const status=document.querySelector<HTMLElement>('#status')!
let play:((fresh:boolean)=>void)|undefined
// Play pressed early gets a moving bar under it and the title stays up; the run begins as soon as the city is ready.
const show=screens(status,'RATTLEJAW',fresh=>{
  if(play)return play(fresh)
  const button=status.querySelector('button')!
  if(!button.classList.contains('wait')){button.classList.add('wait');button.append(document.createElement('i'))}
})
show('start')
import('./main').then(game=>game.boot(status,show)).then(start=>{play=start;if(status.querySelector('.wait'))start(true)})
  .catch(err=>{console.error(err);status.textContent=`${err} • CLICK TO RETRY`;status.onclick=()=>location.reload()})
