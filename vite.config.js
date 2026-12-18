import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import uatProxy from './api/uat.js';
const bridge=server=>{server.middlewares.use('/api/v1',(req,res)=>{req.url='/api/v1'+req.url;void uatProxy(req,res);});};
export default defineConfig({plugins:[react(),{name:'uat-api-proxy',configureServer:bridge,configurePreviewServer:bridge}],server:{host:'127.0.0.1',port:5007,strictPort:true},preview:{host:'127.0.0.1',port:5007,strictPort:true,allowedHosts:['cstore.el91.com']}});
