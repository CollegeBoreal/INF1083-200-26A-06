
import { Component, OnInit } from '@angular/core'
import { NavigationEnd, Router } from '@angular/router'
import { RouterExtensions } from '@nativescript/angular'
import { filter } from 'rxjs/operators'

@Component({
  standalone: false,
  selector: 'ns-app',
  templateUrl: 'app.component.html',
})
export class AppComponent implements OnInit {
  private _activatedUrl: string = '/home'

  constructor(
    private router: Router,
    private routerExtensions: RouterExtensions
  ) {}

  ngOnInit(): void {
    this.router.events
      .pipe(filter((event: any) => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this._activatedUrl = event.urlAfterRedirects
      })
  }

  isComponentSelected(url: string): boolean {
    return this._activatedUrl === url
  }

  onNavItemTap(navItemRoute: string): void {
    if (this.isComponentSelected(navItemRoute)) {
      return
    }

    this.routerExtensions.navigate([navItemRoute], {
      clearHistory: true,
      transition: {
        name: 'fade',
        duration: 250,
      },
    })
  }
}
