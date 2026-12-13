;(() => {
  const mode=location.hash.slice(1)
  const bridge=window.webkit?.messageHandlers?.catfriend || window.chrome?.webview
  const native=!!bridge&&['pet','panel'].includes(mode)
  window.Host={native,pet:native&&mode==='pet',post:(cmd,value)=>{if(native)bridge.postMessage({cmd,value:value??null})}}
  document.documentElement.className=native?'native '+mode+'-mode':'web'
})()
