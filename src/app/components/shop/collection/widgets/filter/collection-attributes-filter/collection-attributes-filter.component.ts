import { Component, Input } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Params } from '../../../../../../shared/interface/core.interface';
import { Attribute } from '../../../../../../shared/interface/attribute.interface';

@Component({
  selector: 'app-collection-attributes-filter',
  templateUrl: './collection-attributes-filter.component.html',
  styleUrls: ['./collection-attributes-filter.component.scss']
})
export class CollectionAttributesComponent {

  @Input() attribute: Attribute;
  @Input() filter: Params;

  public selectedAttributes: string[] = [];

  constructor(private route: ActivatedRoute,
    private router: Router){
  }

  ngOnChanges() {
    this.selectedAttributes = this.filter['attribute'] ? this.filter['attribute'].split(',') : [];
  }

  applyFilter(event: Event) {
    const index = this.selectedAttributes.indexOf((<HTMLInputElement>event?.target)?.value);  // checked and unchecked value

    if ((<HTMLInputElement>event?.target)?.checked)
      this.selectedAttributes.push((<HTMLInputElement>event?.target)?.value); // push in array cheked value
    else
      this.selectedAttributes.splice(index,1);  // removed in array unchecked value

    const nextQueryParams: Record<string, any> = { ...this.route.snapshot.queryParams };
    if (this.selectedAttributes.length) {
      nextQueryParams['attribute'] = this.selectedAttributes.join(',');
    } else {
      delete nextQueryParams['attribute'];
    }
    nextQueryParams['page'] = 1;

    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: nextQueryParams,
      skipLocationChange: false  // do trigger navigation
    });
  }

  // check if the item are selected
  checked(item: string){
    if(this.selectedAttributes?.indexOf(item) != -1){
      return true;
    }
    return false;
  }

}
