import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'mifosx-bancro-credit-return',
  templateUrl: './credit-return.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreditReturnComponent implements OnInit {
  readonly base = '/bancro/credit-returns';
  dates: string[] = [];
  day = '';
  data: any;
  review: any;
  page = 0;
  busy = false;
  error = '';
  dirty = false;
  readonly bankFields = [
    ['bankCode', 'Bank code'],
    ['bankName', 'Bank name'],
    ['state', 'State'],
    ['stateCode', 'State code'],
    ['lga', 'LGA'],
    ['lgaCode', 'LGA code'],
  ];
  readonly categories = [
    'Micro loans',
    'SME',
    'Bills discounted',
    'Hire purchase',
    'Micro-leases',
    'Other loans',
    'Staff loans',
  ];
  readonly sectors = [
    'Agriculture and forestry',
    'Mining and quarry',
    'Manufacturing and food processing',
    'Trade and commerce',
    'Transport and communication',
    'Real estate and construction',
    'Rent and housing',
    'Consumer and personal',
    'Health',
    'Education',
    'Tourism and hospitality',
    'Purchase of shares',
    'Others',
  ];
  readonly models = [
    'Individual',
    'Solidarity group',
    'Neighbourhood revolving fund',
    'Village banking',
    'Wholesale',
    'Credit union',
    'Staff',
    'Other',
  ];
  readonly buckets = ['1–30', '31–60', '61–90', '91–180', '181–360', 'Over 360'];
  constructor(private http: HttpClient) {}
  async ngOnInit() {
    try {
      this.dates = await this.http.get<string[]>(this.base).toPromise();
      if (this.dates.length) {
        await this.load(this.dates[0]);
      }
    } catch {
      this.error = 'Unable to read institution-wide returns. Check head-office access and reporting permissions.';
    }
  }
  async load(day: string) {
    this.busy = true;
    this.error = '';
    this.data = null;
    this.day = day;
    this.page = 0;
    try {
      this.data = await this.http.get(this.base + '/' + day).toPromise();
      this.review = this.data.review || { loans: {} };
      for (const f of this.data.facilities) {
        if (!this.review.loans[f.id]) {
          this.review.loans[f.id] = { includedInterest: f.accrued === 0 ? 0 : null };
        }
      }
      this.dirty = false;
    } catch {
      this.error = 'Unable to load the selected close.';
    } finally {
      this.busy = false;
    }
  }
  async save() {
    this.busy = true;
    this.error = '';
    try {
      await this.http.put(this.base + '/' + this.day + '?revision=' + this.data.revision, this.review).toPromise();
      await this.load(this.day);
    } catch {
      this.error = 'Save failed. Check your preparation permission and whether another officer updated the period.';
    } finally {
      this.busy = false;
    }
  }
  async approve() {
    this.busy = true;
    this.error = '';
    try {
      await this.http.post(this.base + '/' + this.day + '/approve?revision=' + this.data.revision, {}).toPromise();
      await this.load(this.day);
    } catch {
      this.error = 'Approval failed. A different authorised officer must check the latest reconciled version.';
    } finally {
      this.busy = false;
    }
  }
  async download() {
    try {
      const file = await this.http.get(this.base + '/' + this.day + '/file', { responseType: 'blob' }).toPromise();
      const url = URL.createObjectURL(file);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'MMFBR-credit-' + (this.data.approved ? 'checked-' : 'draft-') + this.day + '.xls';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      this.error = 'Unable to export this period.';
    }
  }
}
