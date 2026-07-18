import { Component, Input, OnChanges } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Params } from '../../../../../../shared/interface/core.interface';

@Component({
  selector: 'app-collection-filter',
  templateUrl: './collection-filter.component.html',
  styleUrls: ['./collection-filter.component.scss']
})
export class CollectionFilterComponent implements OnChanges {

  @Input() filter: Params;
  public filters: string[];

  public filtersObj: { [key: string]: string[] } = {
    category: [],
    brand: [],
    tag: [],
    rating: [],
    price: [],
    attribute: []
  };

  constructor(private route: ActivatedRoute,
    private router: Router) {}

  ngOnChanges() {
    this.filtersObj = {
      category: this.splitFilter('category'),
      brand: this.splitFilter('brand'),
      tag: this.splitFilter('tag'),
      rating: this.splitFilter('rating'),
      price: this.splitFilter('price'),
      attribute: this.splitFilter('attribute')
    };

    this.filters = this.mergeFilters();
  }

  remove(tag: string) {
    const normalizedTag = (tag ?? '').toString().trim().toLowerCase();

    Object.keys(this.filtersObj).forEach((key) => {
      this.filtersObj[key] = this.filtersObj[key].filter((val: string) => {
        const normalizedVal = (val ?? '').toString().trim().toLowerCase();
        if (key === 'rating') {
          const normalizedRating = (normalizedTag ?? '').replace(/^rating /, '').trim();
          return normalizedVal !== normalizedRating;
        }
        return normalizedVal !== normalizedTag;
      });
    });

    this.filters = this.mergeFilters();

    // Category filter is stored in the route param (/collections/:category),
    // while other filters are stored in query params.
    const nextQueryParams: Record<string, any> = { ...this.route.snapshot.queryParams };

    // Remove category from query params always; we will control it via the route.
    delete nextQueryParams['category'];

    (Object.keys(this.filtersObj) as Array<keyof typeof this.filtersObj>).forEach((key) => {
      if (key === 'category') return;

      if (this.filtersObj[key].length) {
        nextQueryParams[key] = this.filtersObj[key].join(',');
      } else {
        delete nextQueryParams[key];
      }
    });

    // Reset pagination to first page when filters change.
    nextQueryParams['page'] = 1;

    const nextCategory = this.filtersObj['category'];
    const nextCategoryPath = nextCategory.length ? nextCategory.join(',') : null;

    // Navigate to the correct /collections/:category route so the category chip clears too.
    this.router.navigate(
      nextCategoryPath ? [`/collections/${nextCategoryPath}`] : ['/collections'],
      {
        queryParams: nextQueryParams,
        skipLocationChange: false,
        queryParamsHandling: ''
      }
    );
  }

  clear() {
    // Clear all filter-related query params and reset the category route param.
    const nextQueryParams: Record<string, any> = { ...this.route.snapshot.queryParams };

    (Object.keys(this.filtersObj) as Array<keyof typeof this.filtersObj>).forEach((key) => {
      delete nextQueryParams[key];
    });

    nextQueryParams['page'] = 1;

    this.router.navigate(['/collections'], {
      queryParams: nextQueryParams,
      skipLocationChange: false,
      queryParamsHandling: ''
    });
  }

  private splitFilter(filterKey: keyof Params): string[] {
    return this.filter && this.filter[filterKey] ? this.filter[filterKey].split(',') : [];
  }

  private mergeFilters(): string[] {
    return [
      ...this.filtersObj['category'],
      ...this.filtersObj['brand'],
      ...this.filtersObj['tag'],
      ...this.filtersObj['rating'].map(val => val.startsWith('rating ') ? val : `rating ${val}`),
      ...this.filtersObj['price'],
      ...this.filtersObj['attribute']
    ];
  }
}
