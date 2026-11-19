#!/bin/bash
# Focused debug: auth dialog + assert helper.
set -u
cd /home/z/my-project
AB="agent-browser"

$AB open "http://localhost:3000/#/dashboard" > /dev/null 2>&1
sleep 3

echo "--- dialog state before click:"
$AB eval "!!document.querySelector('[role=dialog]')" 2>&1

echo "--- clicking the hero CTA via eval (bypasses agent-browser matching):"
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.innerText.includes('Sign in / create account'));
  if (!b) return 'CTA not found';
  b.click();
  return 'CTA clicked';
})()" 2>&1
sleep 1
echo "--- dialog state after click:"
$AB eval "!!document.querySelector('[role=dialog]')" 2>&1
echo "--- inputs in dialog:"
$AB eval "[...document.querySelectorAll('[role=dialog] input')].map(i => i.type).join(',')" 2>&1

echo "--- filling via native setter + React input event:"
$AB eval "
(() => {
  const dlg = document.querySelector('[role=dialog]');
  if (!dlg) return 'no dialog';
  const email = dlg.querySelector('input[type=\"email\"]');
  const pass = dlg.querySelector('input[type=\"password\"]');
  if (!email || !pass) return 'missing inputs';
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(email, 'student@dataverse.academy');
  email.dispatchEvent(new Event('input', { bubbles: true }));
  setter.call(pass, 'Student123!');
  pass.dispatchEvent(new Event('input', { bubbles: true }));
  return 'filled: ' + email.value + ' / ' + pass.value.length + ' chars';
})()" 2>&1

echo "--- submitting:"
$AB eval "
(() => {
  const dlg = document.querySelector('[role=dialog]');
  const form = dlg?.querySelector('form');
  if (!form) return 'no form';
  const btn = form.querySelector('button[type=\"submit\"]');
  if (!btn) return 'no submit';
  btn.click();
  return 'submit clicked';
})()" 2>&1
sleep 5
echo "--- cookie set?"
$AB eval "document.cookie.includes('dva_session') ? 'session cookie present' : 'NO cookie'" 2>&1
echo "--- page now (first 200 chars):"
$AB eval "document.body.innerText.slice(0, 200)" 2>&1
