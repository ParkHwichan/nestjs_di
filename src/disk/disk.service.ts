import { Injectable } from '@nestjs/common';
import { PowerService } from 'src/power/power.service';

@Injectable()
export class DiskService {
    constructor(private powerService: PowerService) {}

    getData() {
        console.log(`Getting data from disk`);
        this.powerService.supplyPower(20);
        
        return `Data from disk`;
    }
}
