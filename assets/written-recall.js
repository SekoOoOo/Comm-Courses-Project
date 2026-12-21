(function(){
"use strict";
function mount(section,groups){
 const document=section.ownerDocument
 const controls=document.createElement('aside')
 for(const [tag,cls,label] of [['output','',''],['button','btn sm secondary hide','Hide all'],['button','btn sm show','Reveal all']]){
  const node=document.createElement(tag)
  node.className=cls
  node.textContent=label
  controls.append(node)
 }
 const progress=document.createElement('progress')
 progress.setAttribute('aria-label','Words revealed')
 section.append(controls,progress,document.createElement('ol'))
 const list=section.querySelector('ol')
 const tiles=[]
 let rowCount=0
 function update(){
  const shown=tiles.reduce((sum,tile)=>sum+(tile.visible?tile.words:0),0)
  section.querySelector('output').textContent=shown+' / '+total+' words revealed'
  section.querySelector('progress').value=shown
 }
 function makeTile(part){
  const tile=document.createElement('button')
  tile.className='tile'
  tile.textContent=part
  tile.words=part.split(/ +/).filter(word=>/\w/.test(word)).length
  const label='Hidden phrase '+(tiles.length+1)
  tile.reveal=yes=>{
   tile.visible=yes
   tile.setAttribute('aria-pressed',String(yes))
   tile.setAttribute('aria-label',yes?part:label)
  }
  tile.reveal(false)
  tile.onclick=()=>{
   tile.reveal(!tile.visible)
   update()
  }
  tiles.push(tile)
  return tile
 }
 for(const [title,items,hideTitle] of groups){
  const term=document.createElement('li')
  if(!hideTitle){
   const heading=document.createElement('strong')
   heading.className='recall-title'
   heading.append(title)
   term.append(heading)
  }
  const group=document.createElement('ul')
  term.append(group)
  list.append(term)
  for(const [lineIndex,line] of items.entries()){
   const text=hideTitle && lineIndex===0?'['+title+']: '+line:line
   const row=document.createElement('li')
   row.className='row'
   row.tabIndex=0
   rowCount+=1
   row.setAttribute('aria-label','Toggle sentence '+rowCount)
   const sentence=document.createElement('div')
   row.append(sentence)
   group.append(row)
   const phrases=[]
   // Only punctuation outside an authored phrase remains visible.
   text.split(/\[([^\]]+)\]/g).forEach((part,partIndex)=>{
    if(partIndex%2===0){sentence.append(part);return}
    const tile=makeTile(part)
    phrases.push(tile)
    sentence.append(tile)
   })
   row.onkeydown=event=>{
    if(event.target!==row || !['Enter',' '].includes(event.key))return
    event.preventDefault()
    row.click()
   }
   row.onclick=event=>{
    if(phrases.includes(event.target))return
    const reveal=phrases.some(tile=>!tile.visible)
    phrases.forEach(tile=>tile.reveal(reveal))
    update()
   }
  }
 }
 const total=tiles.reduce((sum,tile)=>sum+tile.words,0)
 section.querySelector('progress').max=total
 function toggleAll(visible){
  tiles.forEach(tile=>tile.reveal(visible))
  update()
 }
 section.querySelector('.show').onclick=()=>toggleAll(true)
 section.querySelector('.hide').onclick=()=>toggleAll(false)
 update()
}
if(typeof module !== 'undefined') module.exports={mount}
else window.WrittenRecall={mount}
})()
