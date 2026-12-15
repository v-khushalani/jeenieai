import { describe, expect, it } from 'vitest';
import { websiteCors } from './websiteCors';
describe('JEEnie website origins', () => {
  for (const origin of ['https://www.jeenie.website','https://jeenie.website','https://localhost']) {
    it(`allows ${origin}`, () => expect(websiteCors(new Request('https://api.example.com',{headers:{origin}}))['Access-Control-Allow-Origin']).toBe(origin));
  }
  it('does not permit arbitrary embedding websites', () => expect(websiteCors(new Request('https://api.example.com',{headers:{origin:'https://attacker.example'}}))['Access-Control-Allow-Origin']).toBeUndefined());
});
