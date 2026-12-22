// Clipboard API on HTTPS, with a selection-based fallback for phone previews.
export async function copyText(value) {
  const text=String(value);
  try { if(globalThis.navigator?.clipboard?.writeText){await navigator.clipboard.writeText(text);return true;} } catch {}
  const previous=document.activeElement,field=document.createElement('textarea');
  field.value=text;field.readOnly=true;field.tabIndex=-1;field.setAttribute('aria-hidden','true');
  Object.assign(field.style,{position:'fixed',left:'0',top:'0',opacity:'0',pointerEvents:'none',fontSize:'16px'});
  document.body.append(field);let copied=false;
  try {field.focus({preventScroll:true});field.select();field.setSelectionRange(0,text.length);copied=Boolean(document.execCommand?.('copy'));}catch{}
  finally {field.remove();previous?.focus?.({preventScroll:true});}
  return copied;
}
