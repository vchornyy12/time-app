// @vitest-environment node
import {beforeEach,describe,expect,it,vi} from 'vitest'
import {NextRequest} from 'next/server'
const mocks=vi.hoisted(()=>({getUser:vi.fn(),getSession:vi.fn(),setSession:vi.fn(),signOut:vi.fn(),cookies:null as unknown as {setAll:(c:unknown[])=>void}}))
vi.mock('@supabase/ssr',()=>({createServerClient:(_url:unknown,_key:unknown,options:{cookies:typeof mocks.cookies})=>{
  mocks.cookies=options.cookies
  // The middleware verifies the session token locally with getClaims; mocks.getUser
  // stands for "who the verified token belongs to" and is mapped to claims here.
  const getClaims=async()=>{const r=await mocks.getUser();const u=r?.data?.user;return u?{data:{claims:{sub:u.id,app_metadata:u.app_metadata}},error:null}:{data:null,error:null}}
  return {auth:{getClaims,getUser:mocks.getUser,getSession:mocks.getSession,setSession:mocks.setSession,signOut:mocks.signOut}}
}}))
import {updateSession} from './middleware'
beforeEach(()=>{
  vi.resetAllMocks()
  mocks.getUser.mockResolvedValue({data:{user:{id:'verified-owner'}}})
  mocks.getSession.mockResolvedValue({data:{session:{access_token:'access',refresh_token:'refresh'}},error:null})
  mocks.setSession.mockImplementation(async()=>{
    mocks.cookies.setAll([{name:'session',value:'clean',options:{path:'/'}}])
    return {error:null}
  })
  mocks.signOut.mockImplementation(async()=>{mocks.cookies.setAll([{name:'session',value:'',options:{path:'/',maxAge:0}}]);return {error:null}})
})
describe('existing session credential hygiene',()=>{
  it('removes provider credentials from a verified old session without returning them to the browser',async()=>{
    mocks.getSession.mockResolvedValue({data:{session:{access_token:'access',refresh_token:'refresh',provider_token:'synthetic-provider',provider_refresh_token:'synthetic-refresh'}},error:null})
    const response=await updateSession(new NextRequest('https://app.test/inbox'))
    expect(mocks.setSession).toHaveBeenCalledWith({access_token:'access',refresh_token:'refresh'})
    expect(response.cookies.get('session')?.value).toBe('clean')
  })
  it('retains cookie cleanup on an unauthenticated redirect and drops query credentials',async()=>{
    mocks.getUser.mockImplementation(async()=>{mocks.cookies.setAll([{name:'session',value:'',options:{path:'/',maxAge:0}}]);return {data:{user:null}}})
    const response=await updateSession(new NextRequest('https://app.test/inbox?code=sensitive'))
    expect(response.headers.get('location')).toBe('https://app.test/login')
    expect(response.cookies.get('session')?.value).toBe('')
    expect(mocks.getSession).not.toHaveBeenCalled()
  })
  it('does not rewrite a clean session and clears cookies if sanitization fails',async()=>{
    await updateSession(new NextRequest('https://app.test/inbox'))
    expect(mocks.setSession).not.toHaveBeenCalled()
    mocks.getSession.mockResolvedValue({data:{session:null},error:new Error('unavailable')})
    const response=await updateSession(new NextRequest('https://app.test/inbox'))
    expect(mocks.signOut).toHaveBeenCalledWith({scope:'local'})
    expect(response.headers.get('location')).toBe('https://app.test/login')
    expect(response.cookies.get('session')?.value).toBe('')
  })
})
describe('crawler files',()=>{
  it.each(['/robots.txt','/sitemap.xml'])('serves %s to signed-out visitors instead of redirecting to /login',async(path)=>{
    mocks.getUser.mockResolvedValue({data:{user:null}})
    const response=await updateSession(new NextRequest(`https://app.test${path}`))
    expect(response.headers.get('location')).toBeNull()
  })
})
describe('public by default',()=>{
  it('lets an unknown address through so Next renders a 404',async()=>{
    mocks.getUser.mockResolvedValue({data:{user:null}})
    const response=await updateSession(new NextRequest('https://app.test/no-such-page'))
    expect(response.headers.get('location')).toBeNull()
  })
  it.each(['/inbox','/settings/x','/api/export'])('sends a signed-out visitor from %s to /login',async(path)=>{
    mocks.getUser.mockResolvedValue({data:{user:null}})
    const response=await updateSession(new NextRequest(`https://app.test${path}`))
    expect(response.headers.get('location')).toBe('https://app.test/login')
  })
  it('does not treat a lookalike prefix as protected',async()=>{
    mocks.getUser.mockResolvedValue({data:{user:null}})
    const response=await updateSession(new NextRequest('https://app.test/inboxes-guide'))
    expect(response.headers.get('location')).toBeNull()
  })
})
describe('terms consent gate',()=>{
  it('sends a user who has not accepted the current terms to /consent with the way back',async()=>{
    const response=await updateSession(new NextRequest('https://app.test/next-actions?context=%40home'))
    expect(response.headers.get('location')).toBe('https://app.test/consent?next=%2Fnext-actions%3Fcontext%3D%2540home')
  })
  it('lets a user who accepted the current terms through, and never gates APIs or public pages',async()=>{
    const {TERMS_VERSION}=await import('@/lib/legal/terms')
    mocks.getUser.mockResolvedValue({data:{user:{id:'u',app_metadata:{terms_version:TERMS_VERSION}}}})
    expect((await updateSession(new NextRequest('https://app.test/inbox'))).headers.get('location')).toBeNull()
    mocks.getUser.mockResolvedValue({data:{user:{id:'u',app_metadata:{}}}})
    expect((await updateSession(new NextRequest('https://app.test/api/export'))).headers.get('location')).toBeNull()
    expect((await updateSession(new NextRequest('https://app.test/privacy'))).headers.get('location')).toBeNull()
    expect((await updateSession(new NextRequest('https://app.test/consent'))).headers.get('location')).toBeNull()
  })
})
