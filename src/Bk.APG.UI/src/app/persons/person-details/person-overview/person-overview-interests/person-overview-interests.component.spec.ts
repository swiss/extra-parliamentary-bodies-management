import {ComponentFixture, TestBed} from '@angular/core/testing';
import {MatTableModule} from '@angular/material/table';
import {TranslatePipe} from '@ngx-translate/core';
import {MockModule, MockPipe} from 'ng-mocks';
import {PersonOverviewInterestsComponent} from './person-overview-interests.component';

describe('PersonsInterestComponent', () => {
    let component: PersonOverviewInterestsComponent;
    let fixture: ComponentFixture<PersonOverviewInterestsComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PersonOverviewInterestsComponent, MockPipe(TranslatePipe), MockModule(MatTableModule), PersonOverviewInterestsComponent],
            providers: [],
        }).compileComponents();

        fixture = TestBed.createComponent(PersonOverviewInterestsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
