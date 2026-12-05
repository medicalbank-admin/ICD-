"use client";

import { useState } from "react";

export default function AdminStoreManager({ initialProducts, initialOrders }) {
  const [products,setProducts]=useState(initialProducts);
  const [orders,setOrders]=useState(initialOrders);
  const [form,setForm]=useState({sku:"",name:"",description:"",price:"",stock:"",imageUrl:""});
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");

  async function publish(e){
    e.preventDefault();setBusy(true);setMessage("");setError("");
    try{
      const response=await fetch("/api/admin/products",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"Could not publish case.");
      setProducts(current=>[{...data.product,isActive:true},...current]);setForm({sku:"",name:"",description:"",price:"",stock:"",imageUrl:""});setMessage(data.message);
    }catch(err){setError(err.message);}finally{setBusy(false);}
  }
  async function updateStatus(id,status){
    setBusy(true);setMessage("");setError("");
    try{
      const response=await fetch("/api/admin/orders/"+id,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status})});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"Could not update order.");
      setOrders(current=>current.map(o=>o.id===id?{...o,status}:o));setMessage("Order status updated.");
    }catch(err){setError(err.message);}finally{setBusy(false);}
  }
  return <div className="store-admin">
    <div className="store-admin-columns">
      <section><h3>Publish a case listing</h3><p className="admin-help">Only published listings with available stock appear in the public case store.</p>
        <form className="product-admin-form" onSubmit={publish}>
          <label>SKU / CASE REFERENCE<input required value={form.sku} onChange={e=>setForm({...form,sku:e.target.value})} placeholder="ICD-CASE-004"/></label>
          <label>CASE TITLE<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="The missing testament"/></label>
          <label className="wide">DESCRIPTION<textarea required value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Describe the physical case contents and experience."/></label>
          <label>PRICE (PKR)<input required type="number" min="1" step="1" value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/></label>
          <label>AVAILABLE STOCK<input required type="number" min="0" max="10000" step="1" value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})}/></label>
          <label className="wide">CASE IMAGE HTTPS URL <input type="url" value={form.imageUrl} onChange={e=>setForm({...form,imageUrl:e.target.value})} placeholder="https://…"/></label>
          <button disabled={busy}>{busy?"SAVING…":"PUBLISH CASE LISTING"}</button>
        </form>
      </section>
      <section><h3>Store inventory</h3>{products.length?products.map(p=><div className="store-admin-row" key={p.id}><span><b>{p.name}</b><small>{p.sku} · {p.stock} in stock</small></span><strong>PKR {p.price}</strong></div>):<p className="admin-empty">No case listings have been created yet.</p>}</section>
    </div>
    {message&&<p className="admin-feedback">{message}</p>}{error&&<p className="store-error">{error}</p>}
    <section className="orders-admin"><h3>Recent customer orders</h3>{orders.length?<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>AMOUNT</th><th>STATUS</th><th>UPDATE</th></tr></thead><tbody>{orders.map(o=><tr key={o.id}><td>{o.orderNumber}<br/><small>{o.trackingCode}</small></td><td>{o.customerName}<br/><small>{o.customerEmail}</small></td><td>PKR {o.total}</td><td>{o.status}</td><td><select value={o.status} disabled={busy} onChange={e=>updateStatus(o.id,e.target.value)}>{["PENDING","PAID","PROCESSING","DISPATCHED","DELIVERED","CANCELLED","REFUNDED"].map(s=><option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table></div>:<p className="admin-empty">No customer orders have been placed yet.</p>}</section>
  </div>;
}
