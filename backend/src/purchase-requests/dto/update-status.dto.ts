import { IsEnum } from 'class-validator';
import { RequestStatus } from '../../common/enums';

export class UpdateStatusDto {
  @IsEnum(RequestStatus)
  status: RequestStatus;
}
