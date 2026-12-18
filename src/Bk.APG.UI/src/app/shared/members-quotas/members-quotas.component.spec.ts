import {DecimalPipe} from '@angular/common';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {By} from '@angular/platform-browser';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';
import {ObliqueModule, ObPopoverDirective, ObPopoverModule, WINDOW} from '@oblique/oblique';
import {MockPipes, MockService} from 'ng-mocks';
import {MembersQuotasComponent} from './members-quotas.component';

describe('MembersQuotasComponent', () => {
    let component: MembersQuotasComponent;
    let fixture: ComponentFixture<MembersQuotasComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [MembersQuotasComponent, ObliqueModule, MockPipes(DecimalPipe, TranslatePipe), ObPopoverModule],
            providers: [
                {provide: WINDOW, useValue: window},
                {provide: TranslateService, useValue: MockService<TranslateService>},
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(MembersQuotasComponent);
        component = fixture.componentInstance;

        fixture.componentRef.setInput('membersQuotas', {});

        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should update aria-expanded when the popover opens and closes outside the template events', async () => {
        const popover = fixture.debugElement.query(By.directive(ObPopoverDirective)).injector.get(ObPopoverDirective);
        const table = fixture.nativeElement.querySelector('table') as HTMLElement;

        popover.open();
        await fixture.whenStable();
        expect(table.getAttribute('aria-expanded')).toBe('true');

        // e.g. closed by an outside click or Escape
        popover.close();
        await fixture.whenStable();
        expect(table.getAttribute('aria-expanded')).toBe('false');
    });
});
