// Beta 0.9.5.4 (C6): one receipt per expense. The file lives in Firebase Storage next to the trip's documents, at trips/{tripId}/sources/{expenseId}/{fileName}
// (the layout storage.rules already allows for the Owner and Editors: no rules change), and its path, display name and type are kept on the expense:
//   expense.receipt = {path, name, type, size, pending?, v?}   (null when there is none)
// A receipt taken offline is kept on the device (local-photos.js) and flagged `pending` until it is uploaded; `v` is a stamp so a receipt replaced while an upload
// is in flight is not wrongly marked uploaded. Everything here is pure or takes its dependencies as arguments, so the offline -> online flow is testable.
export const RECEIPT_MAX_BYTES=15*1024*1024;
export const RECEIPT_ACCEPT='image/*,application/pdf';
const EXTENSIONS={'application/pdf':'pdf','image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/heic':'heic','image/heif':'heif','image/gif':'gif'};

export const isPdf=receipt=>receipt?.type==='application/pdf'||/\.pdf$/i.test(receipt?.name||'');
// The stored file name: ASCII only and unique per attachment (the person's own file name is kept for display, not for the path).
export function receiptFileName(type,now=Date.now()){
  return `receipt-${now}.${EXTENSIONS[type]||(String(type).startsWith('image/')?'jpg':'bin')}`;
}
export const receiptPath=(tripId,expenseId,fileName)=>`trips/${tripId}/sources/${expenseId}/${fileName}`;
// Checks a file before it is taken in: an image or a PDF, at most 15 MB. Returns {ok:true} or {ok:false,error:'type'|'size'|'empty'}.
export function checkReceiptFile(file){
  if(!file||!file.size)return {ok:false,error:'empty'};
  const type=String(file.type||'');
  if(!(type.startsWith('image/')||type==='application/pdf'||/\.pdf$/i.test(file.name||'')))return {ok:false,error:'type'};
  if(file.size>RECEIPT_MAX_BYTES)return {ok:false,error:'size'};
  return {ok:true};
}
// The record kept on the expense for a freshly chosen file (the blob is the shrunk image or the PDF as it came; `pending` until uploaded).
export function newReceipt({tripId,expenseId,blob,name,now=Date.now()}){
  const type=blob.type||'application/octet-stream';
  return {path:receiptPath(tripId,expenseId,receiptFileName(type,now)),name:String(name||'').slice(0,120)||receiptFileName(type,now),type,size:blob.size||0,pending:true,v:now};
}
// What reaches the stored expense: a well-formed record or null.
export function cleanReceipt(value){
  if(!value||typeof value!=='object'||typeof value.path!=='string'||!value.path)return null;
  const receipt={path:value.path,name:String(value.name||'').slice(0,120),type:String(value.type||''),size:Number(value.size)||0};
  if(value.pending){receipt.pending=true;receipt.v=Number(value.v)||0}
  return receipt;
}
// The objects to delete when an expense's receipt is replaced or removed (the old one), or when the expense itself goes (pass next=null).
export function receiptsToDelete(previous,next){
  const old=previous?.receipt,keep=next?.receipt;
  return old?.path&&old.path!==keep?.path?[old]:[];
}
export const receiptPathsOf=expenses=>(expenses||[]).map(expense=>expense?.receipt?.path).filter(Boolean);
export const pendingReceipts=expenses=>(expenses||[]).filter(expense=>expense?.receipt?.pending);
// Uploads every pending receipt it can. Dependencies are injected: getExpenses, getBlob(path), upload({expense,receipt,blob}), online(), save().
// A receipt replaced while its upload was in flight (the stamp `v` changed) keeps its pending flag and goes round again.
export async function syncPendingReceipts({getExpenses,getBlob,upload,online,save}){
  const result={uploaded:0,lost:0,pending:0};
  if(!online())return {...result,pending:pendingReceipts(getExpenses()).length};
  for(let round=0;round<3;round+=1){
    let again=false;
    for(const item of pendingReceipts(getExpenses())){
      const live=()=>getExpenses().find(expense=>expense.id===item.id)?.receipt;
      const snapshot=item.receipt;
      if(!live()?.pending||live().v!==snapshot.v)continue;
      const blob=await getBlob(snapshot.path);
      if(!blob){result.lost+=1;continue}
      await upload({expense:item,receipt:snapshot,blob});
      const after=live();
      if(after?.pending&&after.v===snapshot.v){delete after.pending;delete after.v;result.uploaded+=1;await save()}else again=true;
    }
    if(!again)break;
  }
  result.pending=pendingReceipts(getExpenses()).length;
  return result;
}
