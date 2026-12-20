/* History Games visual engine.  Original, modern illustrated sprites; never historical sources.
   All simulation logic stays in its original game. Image failures fall back to original drawings. */
(() => {
  'use strict';
  const current = document.currentScript;
  const root = current ? new URL('.', current.src) : new URL('assets/', location.href);
  const images = {}, sprites = {};
  const adventure = {
    oak:[0,0,321,305], cypress:[329,0,300,306], reeds:[650,0,299,303], rocks:[974,15,278,284],
    cabin:[3,310,315,296], barn:[323,310,307,296], hollow:[633,307,316,300], fire:[976,313,274,290],
    front:[73,610,168,305], back:[390,610,170,305], left:[680,610,210,305], right:[985,610,220,305],
    man:[74,916,171,330], woman:[390,916,170,330], guard:[700,916,200,330], corn:[1007,916,248,330]
  };
  const street = {
    buick:[76,0,165,322], blueCar:[393,0,165,322], greenCar:[706,0,165,322], creamCar:[1019,0,165,322],
    station:[0,335,315,271], diner:[319,335,310,271], motel:[633,335,312,271], pump:[1020,328,183,275],
    shop:[5,607,305,319], bank:[319,607,308,319], office:[635,607,308,319], church:[949,607,305,319],
    pedestrian:[42,934,215,313], lady:[364,934,215,313], worker:[667,934,200,313], lamp:[1024,934,150,313]
  };
  function load(kind, file, map, ow, oh) {
    if (images[kind]) return;
    const img = new Image(); images[kind] = img;
    img.onload = () => {
      // Extract each cel once. For the street sheet, discard its translucent neutral matte
      // in the canvas rasterization pass; opaque vehicle enamel and masonry are preserved.
      const atlas = document.createElement('canvas');
      atlas.width=img.naturalWidth; atlas.height=img.naturalHeight;
      const ctx=atlas.getContext('2d',{willReadFrequently:kind==='street'});
      ctx.drawImage(img,0,0);
      if(kind==='street'){
        try {
          const frame=ctx.getImageData(0,0,atlas.width,atlas.height), d=frame.data;
          for(let i=0;i<d.length;i+=4){
            const low=Math.min(d[i],d[i+1],d[i+2]), high=Math.max(d[i],d[i+1],d[i+2]);
            if(low>208 && high-low<32 && d[i+3]<243){
              // Smooth antialiasing at the painted silhouette, rather than an opaque rectangle.
              const matte=Math.max(0,Math.min(1,(250-low)/29));
              const keep=Math.max(0,Math.min(1,(d[i+3]-215)/28));
              d[i+3]=Math.round(d[i+3]*matte*keep);
            }else if(d[i+3]>238)d[i+3]=255;
          }
          ctx.putImageData(frame,0,0);
        } catch(_) { return; } // file:// security restrictions: retain native game rendering
      }
      for(const [key,rect] of Object.entries(map)){
        const [rx,ry,rw,rh]=rect;
        const sx=Math.round(rx*atlas.width/ow),sy=Math.round(ry*atlas.height/oh);
        const sw=Math.min(atlas.width-sx,Math.round(rw*atlas.width/ow));
        const sh=Math.min(atlas.height-sy,Math.round(rh*atlas.height/oh));
        if(sw<1||sh<1)continue;
        const tile=document.createElement('canvas'); tile.width=sw;tile.height=sh;
        tile.getContext('2d').drawImage(atlas,sx,sy,sw,sh,0,0,sw,sh);
        sprites[key]=tile;
      }
    };
    img.onerror=()=>{};
    img.src=new URL(file,root).href;
  }
  const path=location.pathname;
  if(/charles_ball|freedom_quest/.test(path))load('adventure','adventure-sprites.webp',adventure,1262,1246);
  if(/miles_to_go|parrish_street/.test(path))load('street','street-sprites.webp',street,1261,1247);
  function draw(c,name,x,y,w,h,opt={}){
    const img=sprites[name]; if(!img || !c || !(w>0) || !(h>0))return false;
    c.save();
    if(opt.alpha!==undefined)c.globalAlpha*=opt.alpha;
    if(opt.flip){c.translate(x+w,y);c.scale(-1,1);x=0;y=0;}
    c.drawImage(img,x,y,w,h);
    c.restore();return true;
  }
  function shadow(c,x,y,rx,ry,opacity=.27){
    c.save();
    c.translate(x,y);c.scale(1,Math.max(.01,ry/rx));
    const gg=c.createRadialGradient(0,0,0,0,0,rx);
    gg.addColorStop(0,'rgba(0,0,0,'+opacity+')');gg.addColorStop(1,'rgba(0,0,0,0)');
    c.fillStyle=gg;c.fillRect(-rx,-rx,rx*2,rx*2);c.restore();
  }
  // Deterministic fine terrain marks. No random calls during drawing; maps remain unchanged.
  function terrain(c,x,y,size,seed,light='rgba(202,203,136,.13)',dark='rgba(12,28,22,.15)'){
    c.save();
    for(let i=0;i<5;i++){
      const sx=((Math.imul(seed+7,79)+i*131)>>>0)%Math.max(1,Math.floor(size-4));
      const sy=((Math.imul(seed+11,127)+i*67)>>>0)%Math.max(1,Math.floor(size-4));
      c.fillStyle=i%2?light:dark;c.fillRect(x+sx,y+sy,i%2?2:3,1);
    }
    c.restore();
  }
  function heroDir(angle){
    return Math.abs(Math.cos(angle))>Math.abs(Math.sin(angle))?(Math.cos(angle)>0?'right':'left'):(Math.sin(angle)>0?'front':'back');
  }
  // Night-time rim lighting and a consistent visual language for actionable objects.
  function ring(c,x,y,r,color,tick){
    c.save();c.strokeStyle=color;c.lineWidth=1.3;
    c.globalAlpha=.65+.22*Math.sin(tick*.075);
    c.beginPath();c.ellipse(x,y,r,r*.39,0,0,Math.PI*2);c.stroke();c.restore();
  }
  window.HistoryArt={draw,shadow,terrain,heroDir,ring,ready:name=>Boolean(sprites[name])};
})();
