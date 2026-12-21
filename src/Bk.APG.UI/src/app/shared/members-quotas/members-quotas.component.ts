import {DecimalPipe} from '@angular/common';
import {ChangeDetectionStrategy, Component, input} from '@angular/core';
import {CommitteeQuotas} from '@api/CommitteeQuotas';
import {TranslatePipe} from '@ngx-translate/core';
import {ObEToggleType, ObPopoverDirective} from '@oblique/oblique';
import {RefreshOnPopoverToggleDirective} from '../refresh-on-popover-toggle/refresh-on-popover-toggle.directive';

@Component({
    selector: 'apg-members-quotas',
    imports: [DecimalPipe, TranslatePipe, ObPopoverDirective, RefreshOnPopoverToggleDirective],
    templateUrl: './members-quotas.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    styleUrl: './members-quotas.component.scss',
})
export class MembersQuotasComponent {
    membersQuotas = input.required<CommitteeQuotas>();

    protected readonly ObEToggleType = ObEToggleType;
}
