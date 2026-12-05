import { CustomParametersTableComponent } from './custom-parameters-table.component';
describe('Scheduler parameter fields', () => {
  let component: CustomParametersTableComponent;
  beforeEach(() => {
    component = new CustomParametersTableComponent();
    component.jobId = '5';
    component.displayName = 'Example';
  });
  it('copies existing parameters so Cancel does not mutate the selected job', () => {
    const input = [{ parameterName: 'office', parameterValue: '3' }];
    component.jobParameters = input;
    component.ngOnInit();
    component.updatedJobParameters[0].parameterValue = '9';
    component.addParameter();
    expect(input).toEqual([{ parameterName: 'office', parameterValue: '3' }]);
  });
  it('omits a wholly blank row and preserves meaningful parameter values', () => {
    component.ngOnInit();
    expect(component.getTableData().jobParameters).toEqual([]);
    component.updatedJobParameters = [{ parameterName: ' code ', parameterValue: ' 001 ' }];
    expect(component.getTableData().jobParameters).toEqual([{ parameterName: 'code', parameterValue: ' 001 ' }]);
  });
  it('rejects partial and duplicate parameter rows', () => {
    component.ngOnInit();
    component.updatedJobParameters[0].parameterName = 'office';
    expect(component.validationError).toContain('both');
    component.updatedJobParameters = [
      { parameterName: 'office', parameterValue: '1' },
      { parameterName: ' office ', parameterValue: '2' },
    ];
    expect(component.validationError).toContain('unique');
  });
  it('prevents add/remove edits while requests are pending', () => {
    component.ngOnInit();
    component.disabled = true;
    component.addParameter();
    component.deleteParameter(0);
    expect(component.updatedJobParameters.length).toBe(1);
  });
});
