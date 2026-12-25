// Enhance text nodes only. Source stays selectable and readable without scripts.
for (const code of document.querySelectorAll('pre > code')) {
  const {start,hot=''}=code.parentElement.dataset
  const token=/("[^"]*"|'[^']*'|\b(?:if|else|return|for|in|of|const|await|continue|break|and|or|not|False|True|null|false|true)\b|\b\d+\b|\b\w+(?=\())/g
  const fragment=document.createDocumentFragment()
  code.textContent.split('\n').forEach((line,i)=>{
    if(i) fragment.append('\n')
    const row=document.createElement('span')
    row.className='line'
    if(start){
      row.dataset.line=Number(start)+i
      if(hot.split(' ').includes(row.dataset.line)) row.classList.add('focusLine')
    }
    line.split(token).forEach((part,k)=>{
      if(k%2===0) return row.append(part)
      const mark=document.createElement('span')
      mark.className=/^["']/.test(part)?'literal':line.includes(part+'(')?'call':'keyword'
      mark.textContent=part
      row.append(mark)
    })
    fragment.append(row)
  })
  code.replaceChildren(fragment)
}
