"use client";
import {useEffect} from 'react';
export default function Fx(){useEffect(()=>{
 const mv=(e:MouseEvent)=>{document.querySelectorAll<HTMLElement>('.g,.gl,.panel').forEach(el=>{const r=el.getBoundingClientRect();el.style.setProperty('--mx',`${e.clientX-r.left}px`);el.style.setProperty('--my',`${e.clientY-r.top}px`)})};
 window.addEventListener('mousemove',mv);
 const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.12});
 const scan=()=>document.querySelectorAll('.rv:not(.in)').forEach(n=>io.observe(n));scan();const mo=new MutationObserver(scan);mo.observe(document.body,{childList:true,subtree:true});
 return()=>{window.removeEventListener('mousemove',mv);io.disconnect();mo.disconnect()}},[]);return null}
