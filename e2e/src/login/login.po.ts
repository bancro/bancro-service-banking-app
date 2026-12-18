import { readFileSync } from 'fs';
/** Protractor Imports */
import { browser, element, by } from 'protractor';

/**
 * Login Page e2e page object
 */
export class LoginPage {

  /** username field */
  usernameField = element(by.css('input[formControlName="username"]'));
  /** password field */
  passwordField = element(by.css('input[formControlName="password"]'));
  /** login button */
  loginButton = element(by.cssContainingText('.login-button', 'Login'));

  /** Forces default language */
  constructor() {
    this.navigateTo();
    browser.executeScript(() => localStorage.setItem('language', 'en-US'));
  }

  /** Navigate to specified url */
  navigateTo() {
    return browser.get('/');
  }

  /** Login with correct credentials */
  validLogin() {
    const file = process.env.TEST_PASSWORD_FILE || process.env.BANCRO_ADMIN_PASSWORD_FILE;
    const secret = process.env.TEST_PASSWORD || (file && readFileSync(file, 'utf8').replace(/\r?\n$/, ''));
    if (!secret) { throw new Error('Configure a test tenant password or password file'); }
    this.usernameField.sendKeys(process.env.TEST_USERNAME || 'bancro');
    this.passwordField.sendKeys(secret);
    this.loginButton.click();
  }

  /** Login with incorrect credentials */
  invalidLogin() {
    this.usernameField.sendKeys('test');
    this.passwordField.sendKeys('123');
    this.loginButton.click();
  }

}
