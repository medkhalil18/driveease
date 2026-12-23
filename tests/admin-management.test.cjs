const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const { createRequire } = require('node:module');

function load(file, mocks = {}, cache = new Map()) {
  const absolute = path.resolve(__dirname, '..', file);
  if (cache.has(absolute)) return cache.get(absolute);
  const localRequire = createRequire(absolute);
  const output = ts.transpileModule(fs.readFileSync(absolute, 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const exports = {};
  cache.set(absolute, exports);
  vm.runInNewContext(output, {
    exports, module: { exports }, console, process, Date, URL,
    require(name) {
      if (Object.hasOwn(mocks, name)) return mocks[name];
      if (name.startsWith('@/')) {
        let relative = 'src/' + name.slice(2);
        if (!path.extname(relative)) relative += fs.existsSync(path.resolve(__dirname, '..', relative + '.ts')) ? '.ts' : '.tsx';
        return load(relative, mocks, cache);
      }
      return localRequire(name);
    },
  }, { filename: absolute });
  return exports;
}
const car = { make: 'Toyota', model: 'Camry', year: 2024, type: 'sedan', transmission: 'automatic', fuel: 'gasoline', seats: 5, pricePerDay: '45.00', location: 'Tunis' };
const params = { params: Promise.resolve({ id: '1' }) };
const request = body => ({ json: async () => body });
const response = { NextResponse: { json: (body, options) => ({ body, status: options?.status || 200 }) } };
function route(file, session, db) {
  return load(file, { 'next/server': response, '@/lib/auth': { getSession: async () => session }, '@/db': { db } });
}
const admin = { userId: 2, role: 'admin' };

test('car inputs reject invalid rates, seats and non-HTTP image URLs', () => {
  const { carSchema } = load('src/lib/car-validation.ts');
  for (const patch of [{ pricePerDay: '-1' }, { pricePerDay: '45.555' }, { pricePerDay: 45.555 }, { seats: 0 }, { imageUrl: 'javascript:alert(1)' }, { year: 1000 }]) {
    assert.equal(carSchema.safeParse({ ...car, ...patch }).success, false);
  }
  assert.equal(carSchema.parse({ ...car, pricePerDay: 45 }).pricePerDay, '45.00');
});
test('fleet listing denies anonymous and customer accounts before database access', async () => {
  for (const session of [null, { userId: 1, role: 'customer' }]) {
    const result = await route('src/app/api/admin/cars/route.ts', session, {}).GET();
    assert.equal(result.status, 403);
  }
});
test('admin fleet includes hidden vehicles', async () => {
  const fleet = [{ id: 1, available: false }, { id: 2, available: true }];
  const db = { select: () => ({ from: () => ({ orderBy: async () => fleet }) }) };
  const result = await route('src/app/api/admin/cars/route.ts', admin, db).GET();
  assert.equal(result.status, 200); assert.deepEqual(result.body.cars, fleet);
});
test('customers cannot edit vehicles', async () => {
  assert.equal((await route('src/app/api/cars/[id]/route.ts', { userId: 1, role: 'customer' }, {}).PUT(request({ pricePerDay: '1' }), params)).status, 403);
});
test('admin edits persist specifications, hidden status and cleared arrays', async () => {
  let saved;
  const db = { update: () => ({ set: data => { saved = data; return { where: () => ({ returning: async () => [{ id: 1, ...data }] }) }; } }) };
  const result = await route('src/app/api/cars/[id]/route.ts', admin, db).PUT(request({ pricePerDay: '50.25', mileage: 0, available: false, features: [], images: [], imageUrl: '' }), params);
  assert.equal(result.status, 200); assert.equal(saved.pricePerDay, '50.25'); assert.equal(saved.available, false);
  assert.equal(saved.features, '[]'); assert.equal(saved.images, '[]'); assert.equal(saved.imageUrl, null); assert.equal(saved.mileage, 0);
});
test('invalid edits return 400 without writing, and missing cars return 404', async () => {
  assert.equal((await route('src/app/api/cars/[id]/route.ts', admin, {}).PUT(request({ pricePerDay: '-2' }), params)).status, 400);
  assert.equal((await route('src/app/api/cars/[id]/route.ts', admin, {}).PUT(request({}), params)).status, 400);
  const db = { update: () => ({ set: () => ({ where: () => ({ returning: async () => [] }) }) }) };
  assert.equal((await route('src/app/api/cars/[id]/route.ts', admin, db).PUT(request({ color: 'Blue' }), params)).status, 404);
});
test('admin accounts cannot create customer reservations', async () => {
  assert.equal((await route('src/app/api/bookings/route.ts', admin, {}).POST(request({ carId: 1 }))).status, 403);
});
test('admin customer-bookings URL redirects to management', async () => {
  const page = load('src/app/bookings/page.tsx', {
    '@/lib/auth': { getSession: async () => admin },
    'next/navigation': { redirect: url => { throw new Error('REDIRECT:' + url); } },
    '@/components/Navbar': {}, '@/components/Footer': {}, '@/components/BookingsClient': {},
  });
  await assert.rejects(page.default(), /REDIRECT:\/admin\?tab=bookings/);
});
test('desktop, profile and mobile menus show customer bookings only for customers', () => {
  const React = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  for (const role of ['admin', 'customer']) {
    let index = 0;
    const states = [{ id: 1, email: 'test@example.com', firstName: 'Test', lastName: 'User', role }, true, true];
    const Navbar = load('src/components/Navbar.tsx', {
      react: { ...React, useEffect: () => {}, useState: () => [states[index++], () => {}] },
      'next/link': props => React.createElement('a', props),
      'next/navigation': { useRouter: () => ({}), usePathname: () => '/admin' },
    }).default;
    const html = renderToStaticMarkup(React.createElement(Navbar));
    assert.equal(html.includes('My Bookings'), role === 'customer');
    assert.equal(html.includes('Admin Dashboard'), role === 'admin');
  }
});

test('session permissions follow the current database role', async () => {
  let role = 'admin';
  const db = { select: () => ({ from: () => ({ where: () => ({ limit: async () => [{ userId: 2, email: 'owner@example.com', role }] }) }) }) };
  const auth = load('src/lib/auth.ts', {
    '@/db': { db }, 'next/headers': { cookies: async () => ({ get: () => ({ value: 'test-session' }) }) },
    jsonwebtoken: { verify: () => ({ userId: 2, email: 'owner@example.com', role: 'customer' }) }, bcryptjs: {},
  });
  assert.equal((await auth.getSession()).role, 'admin');
  role = 'customer';
  assert.equal((await auth.getSession()).role, 'customer');
});
