import config from '../playwright.config'
export default {...config,testDir:'.',testMatch:'book.spec.ts',projects:config.projects?.slice(0,1),workers:1,timeout:340000}
