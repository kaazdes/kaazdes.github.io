import {defineConfig} from 'vite'
export default defineConfig({base:'./',build:{emptyOutDir:false,lib:{entry:'Search.tsx',formats:['iife'],name:'ResearchIndex',fileName:()=> 'ui.js'},rollupOptions:{output:{inlineDynamicImports:true}}},define:{'process.env.NODE_ENV':'"production"'}})
