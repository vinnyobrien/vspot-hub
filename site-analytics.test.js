import test from 'node:test';
import assert from 'node:assert/strict';
import { campaignFields, eventForLink } from './src/lib/site-analytics.js';

test('UTM fields must be complete and exclude unrecognized query data', () => {
  assert.deepEqual(campaignFields(new URLSearchParams('utm_source=linkedin&utm_medium=social&utm_campaign=launch&email=joe@fake.test')), {campaign_source:'linkedin',campaign_medium:'social',campaign_name:'launch'});
  assert.deepEqual(campaignFields(new URLSearchParams('utm_source=linkedin&utm_medium=social&utm_campaign=joe@fake.test')), {});
  assert.deepEqual(campaignFields(new URLSearchParams('utm_source=linkedin&utm_campaign=launch')), {});
});
test('click analytics retain only destination classifications and placement', () => {
  assert.deepEqual(eventForLink('https://open.spotify.com/show/1?email=x@fake.test'), ['outbound_click',{destination_type:'spotify',link_placement:'main'}]);
  assert.equal(eventForLink('https://www.vinnyandco.com/subscribe?token=redacted')[1].destination_type,'substack_subscribe');
  assert.equal(eventForLink('https://thevspotnews.com/sponsors/#partner-enquiry')[0],'cta_click');
  for (const url of ['https://notyoutube.com/offsite','mailto:blah@example.com','/ask/?q=private','/backstage/request/?type=guest']) assert.equal(eventForLink(url),null);
});
