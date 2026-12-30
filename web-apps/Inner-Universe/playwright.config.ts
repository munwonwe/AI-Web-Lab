import {defineConfig} from '@playwright/test'
import {existsSync} from 'node:fs'
const channel=existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe')?'chrome':undefined
export default defineConfig({
 testDir:'tests',workers:3,timeout:100000,reporter:'list',
 use:{baseURL:'http://127.0.0.1:5186',channel,reducedMotion:'reduce',actionTimeout:6500},
 projects:[{name:'pc',use:{viewport:{width:1440,height:900}}},{name:'mobile',use:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}}],
 webServer:[{command:'npm run dev',url:'http://127.0.0.1:5186',reuseExistingServer:true},{command:'npm run rooms',port:5190,reuseExistingServer:true}]
})
