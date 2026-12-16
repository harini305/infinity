const to=(list,d)=>list.map(source=>({source,destination:d,permanent:false}));
export default{reactStrictMode:false,images:{unoptimized:true},devIndicators:false,async headers(){return['/img/:f*','/fonts/:f*'].map(source=>({source,headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}]}))},async redirects(){return[
...to(['/rooms','/rooms-columns','/room/:s*','/the-eight-club'],'/#rooms'),...to(['/facilities','/facility/:s*','/dining','/dining/:s*'],'/#inside'),
...to(['/offers','/offer/:s*','/experiences'],'/#pool'),...to(['/destinations','/destinations/:s*'],'/#nearby'),
...to(['/meetings','/weddingspackage','/bali-prewedding-journey','/events','/inquiry'],'/#events'),...to(['/contact'],'/#book'),...to(['/gallery','/news','/news/:s*'],'/')]}};
