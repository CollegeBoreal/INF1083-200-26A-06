import { Component, OnInit } from '@angular/core'

@Component({
  standalone: false,
  selector: 'Home',
  templateUrl: './home.component.html',
})
export class HomeComponent implements OnInit {
  countries = [
    { name: 'Canada', capital: 'Ottawa', flag: '🇨🇦' },
    { name: 'France', capital: 'Paris', flag: '🇫🇷' },
    { name: 'Sénégal', capital: 'Dakar', flag: '🇸🇳' },
    { name: 'Guinée', capital: 'Conakry', flag: '🇬🇳' },
    { name: 'Japon', capital: 'Tokyo', flag: '🇯🇵' },
  ]

  constructor() {}

  ngOnInit(): void {}
}
